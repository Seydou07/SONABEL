/**
 * Agents : consultation, fiche (matériel détenu, projets, historique) et
 * saisie.
 */
const { Op } = require('sequelize');
const {
  sequelize,
  Agent,
  Fonction,
  Unite,
  Projet,
  MembreProjet,
  Affectation,
  Materiel,
  TypeMateriel,
  Marque,
  EtatMateriel,
  Localisation,
  PvReception,
} = require('../models');
const { STATUT_AFFECTATION, ENTITE, ACTION } = require('../config/constants');
const { AppError, asyncHandler } = require('../utils/errors');
const { journaliser, differences } = require('../services/journal');
const { unitesFiltrees, projetFiltre, verifierAcces, uniteAutorisee } = require('../services/perimetre');
const input = require('../utils/input');

const TRIS = ['matricule', 'nom', 'created_at'];
const CHAMPS_SUIVIS = ['matricule', 'nom', 'prenom', 'telephone', 'email', 'fonction_id', 'unite_id', 'projet_id', 'actif'];

/** Nombre de matériels actuellement détenus par l'agent. */
const NB_MATERIELS = [
  sequelize.literal(
    "(SELECT COUNT(*) FROM affectations a WHERE a.agent_id = `Agent`.`id` AND a.statut = 'en_cours')"
  ),
  'nb_materiels',
];

const nomComplet = (agent) => `${agent.nom} ${agent.prenom || ''}`.trim();

function lireFormulaire(body) {
  const data = {
    matricule: input.text(body.matricule, 50),
    nom: input.text(body.nom, 100),
    prenom: input.text(body.prenom, 100),
    date_naissance: input.date(body.date_naissance),
    telephone: input.text(body.telephone, 20),
    email: input.email(body.email),
    fonction_id: input.id(body.fonction_id),
    unite_id: input.id(body.unite_id),
    projet_id: input.id(body.projet_id),
    actif: input.bool(body.actif, true),
  };
  input.requireFields(data, { matricule: 'Matricule', nom: 'Nom' });
  data.matricule = data.matricule.toUpperCase();
  data.nom = data.nom.toUpperCase();
  return data;
}

/** Met à jour la liste des projets dont l'agent est membre. */
async function synchroniserProjets(agentId, projetIds, transaction) {
  await MembreProjet.destroy({ where: { agent_id: agentId }, transaction });
  if (projetIds.length > 0) {
    await MembreProjet.bulkCreate(
      projetIds.map((projetId) => ({ agent_id: agentId, projet_id: projetId, date_debut: input.today() })),
      { transaction }
    );
  }
}

async function chargerAgent(req, options = {}) {
  const agent = await Agent.findByPk(req.params.id, options);
  if (!agent) throw AppError.notFound('Agent introuvable.');
  verifierAcces(req, { uniteId: agent.unite_id, projetId: agent.projet_id });
  return agent;
}

/** GET /api/agents */
exports.lister = asyncHandler(async (req, res) => {
  const q = req.query;
  const pagination = input.pagination(q, TRIS, 'nom', 'ASC');
  const conditions = [];

  if (q.q) {
    const motif = input.likePattern(q.q);
    conditions.push({
      [Op.or]: [{ nom: { [Op.like]: motif } }, { prenom: { [Op.like]: motif } }, { matricule: { [Op.like]: motif } }],
    });
  }

  const actif = input.bool(q.actif);
  if (actif !== null) conditions.push({ actif });

  const fonctionId = input.id(q.fonction_id);
  if (fonctionId) conditions.push({ fonction_id: fonctionId });

  const unites = await unitesFiltrees(req);
  if (unites) conditions.push({ unite_id: unites });

  const projetId = projetFiltre(req);
  if (projetId) {
    conditions.push({
      [Op.or]: [
        { projet_id: projetId },
        sequelize.literal(
          `EXISTS (SELECT 1 FROM affectation_agents m WHERE m.agent_id = \`Agent\`.\`id\` AND m.projet_id = ${Number(projetId)})`
        ),
      ],
    });
  }

  const resultat = await Agent.findAndCountAll({
    where: conditions.length > 0 ? { [Op.and]: conditions } : {},
    attributes: { include: [NB_MATERIELS] },
    include: [
      { model: Fonction, as: 'fonction', attributes: ['id', 'nom'] },
      { model: Unite, as: 'unite', attributes: ['id', 'nom', 'sigle'] },
      { model: Projet, as: 'projetPrincipal', attributes: ['id', 'nom'] },
    ],
    order: [
      [pagination.sort, pagination.direction],
      ['prenom', 'ASC'],
    ],
    limit: pagination.limit,
    offset: pagination.offset,
    distinct: true,
  });
  res.json(input.paginated(resultat, pagination));
});

/** GET /api/agents/:id : fiche de l'agent avec le matériel qu'il détient. */
exports.detail = asyncHandler(async (req, res) => {
  const agent = await chargerAgent(req, {
    include: [
      { model: Fonction, as: 'fonction', attributes: ['id', 'nom'] },
      { model: Unite, as: 'unite', attributes: ['id', 'nom', 'sigle'] },
      { model: Projet, as: 'projetPrincipal', attributes: ['id', 'nom', 'statut'] },
      { model: Projet, as: 'projets', attributes: ['id', 'nom', 'statut'], through: { attributes: [] } },
    ],
  });

  const affectations = await Affectation.findAll({
    where: { agent_id: agent.id },
    include: [
      {
        model: Materiel,
        as: 'materiel',
        attributes: ['id', 'code_inventaire', 'libelle', 'numero_serie', 'modele'],
        include: [
          { model: TypeMateriel, as: 'type', attributes: ['nom'] },
          { model: Marque, as: 'marque', attributes: ['nom'] },
        ],
      },
      { model: Projet, as: 'projet', attributes: ['id', 'nom'] },
      { model: Localisation, as: 'localisation', attributes: ['id', 'nom'] },
      { model: EtatMateriel, as: 'etatSortie', attributes: ['libelle', 'couleur'] },
    ],
    order: [['date_affectation', 'DESC']],
  });

  const plain = agent.get({ plain: true });
  plain.materiels_detenus = affectations.filter((a) => a.statut === STATUT_AFFECTATION.EN_COURS);
  plain.historique = affectations.filter((a) => a.statut !== STATUT_AFFECTATION.EN_COURS);
  res.json(plain);
});

/** POST /api/agents */
exports.creer = asyncHandler(async (req, res) => {
  const data = lireFormulaire(req.body);
  data.unite_id = uniteAutorisee(req, data.unite_id);
  const projetIds = input.ids(req.body.projets_ids);

  const agent = await sequelize.transaction(async (transaction) => {
    const cree = await Agent.create(data, { transaction });
    await synchroniserProjets(cree.id, projetIds, transaction);
    await journaliser(
      {
        entite: ENTITE.AGENT,
        action: ACTION.CREATION,
        commentaire: `Enregistrement de l'agent ${nomComplet(cree)} (${cree.matricule})`,
        nouvelAgentId: cree.id,
        uniteId: cree.unite_id,
        user: req.user,
      },
      { transaction }
    );
    return cree;
  });
  res.status(201).json(agent);
});

/** PUT /api/agents/:id */
exports.modifier = asyncHandler(async (req, res) => {
  const agent = await chargerAgent(req);
  const data = lireFormulaire(req.body);
  data.unite_id = uniteAutorisee(req, data.unite_id);

  if (!data.actif && agent.actif) {
    const detenus = await Affectation.count({ where: { agent_id: agent.id, statut: STATUT_AFFECTATION.EN_COURS } });
    if (detenus > 0) {
      throw AppError.conflict(
        `Cet agent détient encore ${detenus} matériel(s). Enregistrez leur retour ou transférez-les avant de le désactiver.`
      );
    }
  }

  const avant = agent.get({ plain: true });
  await sequelize.transaction(async (transaction) => {
    await agent.update(data, { transaction });
    if (req.body.projets_ids !== undefined) {
      await synchroniserProjets(agent.id, input.ids(req.body.projets_ids), transaction);
    }
    const details = differences(avant, data, CHAMPS_SUIVIS);
    if (Object.keys(details).length > 0) {
      await journaliser(
        {
          entite: ENTITE.AGENT,
          action: ACTION.MODIFICATION,
          commentaire: `Mise à jour de l'agent ${nomComplet(agent)} (${agent.matricule})`,
          nouvelAgentId: agent.id,
          uniteId: agent.unite_id,
          details,
          user: req.user,
        },
        { transaction }
      );
    }
  });
  res.json(agent);
});

/**
 * DELETE /api/agents/:id
 * Un agent ayant déjà détenu du matériel est conservé pour la traçabilité :
 * il doit être désactivé plutôt que supprimé.
 */
exports.supprimer = asyncHandler(async (req, res) => {
  const agent = await chargerAgent(req);
  const mouvements = await Affectation.count({ where: { agent_id: agent.id } });
  if (mouvements > 0) {
    throw AppError.conflict(
      'Cet agent figure dans l’historique des mouvements : il ne peut pas être supprimé. Désactivez-le.'
    );
  }

  await sequelize.transaction(async (transaction) => {
    await MembreProjet.destroy({ where: { agent_id: agent.id }, transaction });
    await Projet.update({ responsable_id: null }, { where: { responsable_id: agent.id }, transaction });
    await PvReception.update({ agent_id: null }, { where: { agent_id: agent.id }, transaction });
    await agent.destroy({ transaction });
    await journaliser(
      {
        entite: ENTITE.AGENT,
        action: ACTION.SUPPRESSION,
        commentaire: `Suppression de l'agent ${nomComplet(agent)} (${agent.matricule})`,
        uniteId: agent.unite_id,
        user: req.user,
      },
      { transaction }
    );
  });
  res.status(204).end();
});
