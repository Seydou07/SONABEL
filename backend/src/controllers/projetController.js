/**
 * Projets : consultation, fiche (membres, matériel affecté, PV) et saisie.
 */
const { Op } = require('sequelize');
const {
  sequelize,
  Projet,
  MembreProjet,
  Agent,
  Unite,
  Fonction,
  Affectation,
  Materiel,
  TypeMateriel,
  PvReception,
  User,
} = require('../models');
const { STATUT_PROJET, STATUT_AFFECTATION, ENTITE, ACTION } = require('../config/constants');
const { AppError, asyncHandler } = require('../utils/errors');
const { journaliser, differences } = require('../services/journal');
const { unitesFiltrees, verifierAcces, uniteAutorisee } = require('../services/perimetre');
const input = require('../utils/input');

const TRIS = ['nom', 'date_debut', 'date_fin', 'statut', 'budget', 'created_at'];
const CHAMPS_SUIVIS = ['nom', 'statut', 'date_debut', 'date_fin', 'budget', 'unite_id', 'responsable_id'];

/** Compteurs calculés pour chaque projet. */
const COMPTEURS = [
  [
    sequelize.literal('(SELECT COUNT(*) FROM affectation_agents m WHERE m.projet_id = `Projet`.`id`)'),
    'nb_membres',
  ],
  [
    sequelize.literal(
      "(SELECT COUNT(*) FROM affectations a WHERE a.projet_id = `Projet`.`id` AND a.statut = 'en_cours')"
    ),
    'nb_materiels',
  ],
];

function lireFormulaire(body) {
  const data = {
    nom: input.text(body.nom, 100),
    description: input.text(body.description, 5000),
    date_debut: input.date(body.date_debut),
    date_fin: input.date(body.date_fin),
    statut: input.oneOf(body.statut, Object.values(STATUT_PROJET)) || STATUT_PROJET.EN_COURS,
    budget: input.amount(body.budget),
    unite_id: input.id(body.unite_id),
    responsable_id: input.id(body.responsable_id),
  };
  input.requireFields(data, { nom: 'Intitulé', date_debut: 'Date de début', date_fin: 'Date de fin' });
  if (data.date_fin < data.date_debut) {
    throw AppError.badRequest('La date de fin doit être postérieure à la date de début.');
  }
  return data;
}

async function synchroniserMembres(projetId, agentIds, transaction) {
  await MembreProjet.destroy({ where: { projet_id: projetId }, transaction });
  if (agentIds.length > 0) {
    await MembreProjet.bulkCreate(
      agentIds.map((agentId) => ({ projet_id: projetId, agent_id: agentId, date_debut: input.today() })),
      { transaction }
    );
  }
}

async function chargerProjet(req, options = {}) {
  const projet = await Projet.findByPk(req.params.id, options);
  if (!projet) throw AppError.notFound('Projet introuvable.');
  verifierAcces(req, { uniteId: projet.unite_id, projetId: projet.id });
  return projet;
}

/** GET /api/projets */
exports.lister = asyncHandler(async (req, res) => {
  const q = req.query;
  const pagination = input.pagination(q, TRIS, 'date_debut');
  const conditions = [];

  if (q.q) conditions.push({ nom: { [Op.like]: input.likePattern(q.q) } });

  const statut = input.oneOf(q.statut, Object.values(STATUT_PROJET));
  if (statut) conditions.push({ statut });

  const unites = await unitesFiltrees(req);
  if (unites) conditions.push({ unite_id: unites });
  if (req.perimetre.projetId) conditions.push({ id: req.perimetre.projetId });

  const resultat = await Projet.findAndCountAll({
    where: conditions.length > 0 ? { [Op.and]: conditions } : {},
    attributes: { include: COMPTEURS },
    include: [
      { model: Unite, as: 'unite', attributes: ['id', 'nom', 'sigle'] },
      { model: Agent, as: 'responsable', attributes: ['id', 'nom', 'prenom', 'matricule'] },
    ],
    order: [[pagination.sort, pagination.direction], ['id', 'DESC']],
    limit: pagination.limit,
    offset: pagination.offset,
    distinct: true,
  });
  res.json(input.paginated(resultat, pagination));
});

/** GET /api/projets/:id */
exports.detail = asyncHandler(async (req, res) => {
  const projet = await chargerProjet(req, {
    include: [
      { model: Unite, as: 'unite', attributes: ['id', 'nom', 'sigle'] },
      { model: Agent, as: 'responsable', attributes: ['id', 'nom', 'prenom', 'matricule'] },
      {
        model: Agent,
        as: 'membres',
        attributes: ['id', 'matricule', 'nom', 'prenom', 'actif'],
        through: { attributes: [] },
        include: [{ model: Fonction, as: 'fonction', attributes: ['nom'] }],
      },
    ],
  });

  const [affectations, pvs, nbMaterielsAcquis] = await Promise.all([
    Affectation.findAll({
      where: { projet_id: projet.id, statut: STATUT_AFFECTATION.EN_COURS },
      include: [
        {
          model: Materiel,
          as: 'materiel',
          attributes: ['id', 'code_inventaire', 'libelle', 'numero_serie'],
          include: [{ model: TypeMateriel, as: 'type', attributes: ['nom'] }],
        },
        { model: Agent, as: 'agent', attributes: ['id', 'nom', 'prenom', 'matricule'] },
      ],
      order: [['date_affectation', 'DESC']],
    }),
    PvReception.findAll({
      where: { projet_id: projet.id },
      attributes: ['id', 'numero_marche', 'objet', 'date_reception'],
      order: [['date_reception', 'DESC']],
    }),
    Materiel.count({ where: { projet_id: projet.id } }),
  ]);

  res.json({ ...projet.get({ plain: true }), affectations, pvs, nb_materiels_acquis: nbMaterielsAcquis });
});

/** POST /api/projets */
exports.creer = asyncHandler(async (req, res) => {
  const data = lireFormulaire(req.body);
  data.unite_id = uniteAutorisee(req, data.unite_id);

  const projet = await sequelize.transaction(async (transaction) => {
    const cree = await Projet.create(data, { transaction });
    await synchroniserMembres(cree.id, input.ids(req.body.membres_ids), transaction);
    await journaliser(
      {
        entite: ENTITE.PROJET,
        action: ACTION.CREATION,
        commentaire: `Création du projet « ${cree.nom} »`,
        nouveauProjetId: cree.id,
        uniteId: cree.unite_id,
        user: req.user,
      },
      { transaction }
    );
    return cree;
  });
  res.status(201).json(projet);
});

/** PUT /api/projets/:id */
exports.modifier = asyncHandler(async (req, res) => {
  const projet = await chargerProjet(req);
  const data = lireFormulaire(req.body);
  data.unite_id = uniteAutorisee(req, data.unite_id);
  const avant = projet.get({ plain: true });

  await sequelize.transaction(async (transaction) => {
    await projet.update(data, { transaction });
    if (req.body.membres_ids !== undefined) {
      await synchroniserMembres(projet.id, input.ids(req.body.membres_ids), transaction);
    }
    const details = differences(avant, data, CHAMPS_SUIVIS);
    if (Object.keys(details).length > 0) {
      await journaliser(
        {
          entite: ENTITE.PROJET,
          action: ACTION.MODIFICATION,
          commentaire: `Mise à jour du projet « ${projet.nom} »`,
          nouveauProjetId: projet.id,
          uniteId: projet.unite_id,
          details,
          user: req.user,
        },
        { transaction }
      );
    }
  });
  res.json(projet);
});

/**
 * DELETE /api/projets/:id
 * Un projet ayant du matériel, des mouvements ou des PV est conservé pour
 * la traçabilité : il doit être clôturé ou annulé plutôt que supprimé.
 */
exports.supprimer = asyncHandler(async (req, res) => {
  const projet = await chargerProjet(req);
  const where = { projet_id: projet.id };
  const [affectations, materiels, pvs] = await Promise.all([
    Affectation.count({ where }),
    Materiel.count({ where }),
    PvReception.count({ where }),
  ]);
  if (affectations + materiels + pvs > 0) {
    throw AppError.conflict(
      'Ce projet est lié à du matériel, des mouvements ou des PV : il ne peut pas être supprimé. ' +
        'Changez son statut en « Terminé » ou « Annulé ».'
    );
  }

  await sequelize.transaction(async (transaction) => {
    await MembreProjet.destroy({ where, transaction });
    await Agent.update({ projet_id: null }, { where, transaction });
    await User.update({ projet_id: null }, { where, transaction });
    await projet.destroy({ transaction });
    await journaliser(
      {
        entite: ENTITE.PROJET,
        action: ACTION.SUPPRESSION,
        commentaire: `Suppression du projet « ${projet.nom} »`,
        uniteId: projet.unite_id,
        user: req.user,
      },
      { transaction }
    );
  });
  res.status(204).end();
});
