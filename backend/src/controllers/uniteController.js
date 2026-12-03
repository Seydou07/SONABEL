/**
 * Organigramme : directions, départements, divisions, services, cellules
 * et agences, organisés en arborescence.
 */
const { sequelize, Unite, Agent, Materiel, Projet, User, Fonction } = require('../models');
const { ENTITE, ACTION, TYPES_UNITE, STATUT_MATERIEL } = require('../config/constants');
const { AppError, asyncHandler } = require('../utils/errors');
const { journaliser } = require('../services/journal');
const { uniteEtSousUnites } = require('../services/perimetre');
const input = require('../utils/input');

/** Compteurs directs calculés en SQL pour chaque unité. */
const COMPTEURS = [
  [sequelize.literal('(SELECT COUNT(*) FROM agents a WHERE a.unite_id = `Unite`.`id`)'), 'nb_agents'],
  [sequelize.literal('(SELECT COUNT(*) FROM materiels m WHERE m.unite_id = `Unite`.`id`)'), 'nb_materiels'],
];

function lireFormulaire(body) {
  const data = {
    code: input.text(body.code, 50),
    nom: input.text(body.nom, 200),
    sigle: input.text(body.sigle, 20),
    description: input.text(body.description, 2000),
    type_unite: input.oneOf(body.type_unite, TYPES_UNITE) || 'service',
    parent_id: input.id(body.parent_id),
  };
  input.requireFields(data, { code: 'Code', nom: 'Nom' });
  if (data.code) data.code = data.code.toUpperCase();
  return data;
}

/** GET /api/unites : liste à plat, l'interface construit l'arborescence. */
exports.lister = asyncHandler(async (req, res) => {
  const unites = await Unite.findAll({
    attributes: { include: COMPTEURS },
    order: [['nom', 'ASC']],
  });
  res.json(unites);
});

/** GET /api/unites/:id : fiche détaillée d'une unité. */
exports.detail = asyncHandler(async (req, res) => {
  const unite = await Unite.findByPk(req.params.id, {
    include: [
      { model: Unite, as: 'parent', attributes: ['id', 'nom', 'sigle'] },
      { model: Unite, as: 'enfants', attributes: ['id', 'nom', 'sigle', 'type_unite'] },
    ],
  });
  if (!unite) throw AppError.notFound('Unité introuvable.');

  // Les indicateurs couvrent l'unité et toutes ses sous-unités.
  const perimetre = await uniteEtSousUnites(unite.id);
  const [agents, materielsParStatut, projets] = await Promise.all([
    Agent.findAll({
      where: { unite_id: unite.id },
      attributes: ['id', 'matricule', 'nom', 'prenom', 'actif'],
      include: [{ model: Fonction, as: 'fonction', attributes: ['nom'] }],
      order: [['nom', 'ASC']],
    }),
    Materiel.findAll({
      where: { unite_id: perimetre },
      attributes: ['statut', [sequelize.fn('COUNT', sequelize.col('id')), 'total']],
      group: ['statut'],
      raw: true,
    }),
    Projet.findAll({
      where: { unite_id: unite.id },
      attributes: ['id', 'nom', 'statut', 'date_fin'],
      order: [['date_fin', 'DESC']],
    }),
  ]);

  const parc = Object.values(STATUT_MATERIEL).reduce((acc, statut) => ({ ...acc, [statut]: 0 }), {});
  materielsParStatut.forEach((ligne) => {
    parc[ligne.statut] = Number(ligne.total);
  });

  res.json({ ...unite.get({ plain: true }), agents, projets, parc, nb_sous_unites: perimetre.length - 1 });
});

/** Refuse un rattachement qui créerait une boucle dans l'organigramme. */
async function controlerParent(uniteId, parentId) {
  if (!parentId) return;
  if (!(await Unite.findByPk(parentId))) throw AppError.badRequest('Unité parente introuvable.');
  if (uniteId && (await uniteEtSousUnites(uniteId)).includes(parentId)) {
    throw AppError.badRequest('Une unité ne peut pas être rattachée à elle-même ou à l’une de ses sous-unités.');
  }
}

/** POST /api/unites */
exports.creer = asyncHandler(async (req, res) => {
  const data = lireFormulaire(req.body);
  await controlerParent(null, data.parent_id);

  const unite = await Unite.create(data);
  await journaliser({
    entite: ENTITE.UNITE,
    action: ACTION.CREATION,
    commentaire: `Création de l'unité ${unite.sigle || unite.code} - ${unite.nom}`,
    uniteId: unite.id,
    user: req.user,
  });
  res.status(201).json(unite);
});

/** PUT /api/unites/:id */
exports.modifier = asyncHandler(async (req, res) => {
  const unite = await Unite.findByPk(req.params.id);
  if (!unite) throw AppError.notFound('Unité introuvable.');

  const data = lireFormulaire(req.body);
  await controlerParent(unite.id, data.parent_id);

  await unite.update(data);
  await journaliser({
    entite: ENTITE.UNITE,
    action: ACTION.MODIFICATION,
    commentaire: `Modification de l'unité ${unite.sigle || unite.code} - ${unite.nom}`,
    uniteId: unite.id,
    user: req.user,
  });
  res.json(unite);
});

/** DELETE /api/unites/:id : uniquement si l'unité n'est plus utilisée. */
exports.supprimer = asyncHandler(async (req, res) => {
  const unite = await Unite.findByPk(req.params.id);
  if (!unite) throw AppError.notFound('Unité introuvable.');

  const where = { unite_id: unite.id };
  const [enfants, agents, materiels, projets, users] = await Promise.all([
    Unite.count({ where: { parent_id: unite.id } }),
    Agent.count({ where }),
    Materiel.count({ where }),
    Projet.count({ where }),
    User.count({ where }),
  ]);

  const liens = [
    [enfants, 'sous-unité(s)'],
    [agents, 'agent(s)'],
    [materiels, 'matériel(s)'],
    [projets, 'projet(s)'],
    [users, 'compte(s) utilisateur'],
  ]
    .filter(([nombre]) => nombre > 0)
    .map(([nombre, libelle]) => `${nombre} ${libelle}`);

  if (liens.length > 0) {
    throw AppError.conflict(`Suppression impossible : l'unité est encore rattachée à ${liens.join(', ')}.`);
  }

  await unite.destroy();
  await journaliser({
    entite: ENTITE.UNITE,
    action: ACTION.SUPPRESSION,
    commentaire: `Suppression de l'unité ${unite.sigle || unite.code} - ${unite.nom}`,
    user: req.user,
  });
  res.status(204).end();
});
