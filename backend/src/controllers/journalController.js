/**
 * Journal des opérations : consultation filtrée et export CSV.
 */
const { Op } = require('sequelize');
const { Journal, Materiel, Agent, Projet, Unite } = require('../models');
const { ENTITE, ACTION } = require('../config/constants');
const { asyncHandler } = require('../utils/errors');
const { unitesFiltrees, projetFiltre } = require('../services/perimetre');
const input = require('../utils/input');

/** Nombre maximal de lignes exportées. */
const MAX_EXPORT = 20000;

const INCLUDES = [
  { model: Materiel, as: 'materiel', attributes: ['id', 'code_inventaire', 'libelle', 'numero_serie', 'unite_id'] },
  { model: Agent, as: 'ancienAgent', attributes: ['id', 'matricule', 'nom', 'prenom'] },
  { model: Agent, as: 'nouvelAgent', attributes: ['id', 'matricule', 'nom', 'prenom'] },
  { model: Projet, as: 'ancienProjet', attributes: ['id', 'nom'] },
  { model: Projet, as: 'nouveauProjet', attributes: ['id', 'nom'] },
  { model: Unite, as: 'unite', attributes: ['id', 'nom', 'sigle'] },
];

/** Construit la clause de recherche à partir des filtres demandés. */
async function conditions(req) {
  const q = req.query;
  const liste = [];

  const entite = input.oneOf(q.entite, Object.values(ENTITE));
  if (entite) liste.push({ entite });
  const action = input.oneOf(q.action, Object.values(ACTION));
  if (action) liste.push({ action });

  const materielId = input.id(q.materiel_id);
  if (materielId) liste.push({ materiel_id: materielId });

  const agentId = input.id(q.agent_id);
  if (agentId) liste.push({ [Op.or]: [{ ancien_agent_id: agentId }, { nouvel_agent_id: agentId }] });

  const dateDebut = input.date(q.date_debut);
  const dateFin = input.date(q.date_fin);
  if (dateDebut) liste.push({ date_mouvement: { [Op.gte]: new Date(`${dateDebut}T00:00:00Z`) } });
  if (dateFin) liste.push({ date_mouvement: { [Op.lte]: new Date(`${dateFin}T23:59:59Z`) } });

  if (q.q) {
    const motif = input.likePattern(q.q);
    liste.push({
      [Op.or]: [
        { commentaire: { [Op.like]: motif } },
        { created_by: { [Op.like]: motif } },
        { '$materiel.code_inventaire$': { [Op.like]: motif } },
        { '$materiel.numero_serie$': { [Op.like]: motif } },
      ],
    });
  }

  const unites = await unitesFiltrees(req);
  if (unites) liste.push({ [Op.or]: [{ unite_id: unites }, { '$materiel.unite_id$': unites }] });

  const projetId = projetFiltre(req);
  if (projetId) liste.push({ [Op.or]: [{ ancien_projet_id: projetId }, { nouveau_projet_id: projetId }] });

  return liste.length > 0 ? { [Op.and]: liste } : {};
}

/** GET /api/journal */
exports.lister = asyncHandler(async (req, res) => {
  const pagination = input.pagination(req.query, ['date_mouvement'], 'date_mouvement');
  const resultat = await Journal.findAndCountAll({
    where: await conditions(req),
    include: INCLUDES,
    order: [
      ['date_mouvement', pagination.direction],
      ['id', pagination.direction],
    ],
    limit: pagination.limit,
    offset: pagination.offset,
    distinct: true,
    subQuery: false,
  });
  res.json(input.paginated(resultat, pagination));
});

/** Formate une valeur pour une cellule CSV (séparateur point-virgule). */
const cellule = (valeur) => {
  const texte = valeur === null || valeur === undefined ? '' : String(valeur);
  return /[";\n\r]/.test(texte) ? `"${texte.replace(/"/g, '""')}"` : texte;
};

const nom = (agent) => (agent ? `${agent.nom} ${agent.prenom || ''}`.trim() : '');

/** GET /api/journal/export : fichier CSV lisible par Excel (UTF-8 avec BOM). */
exports.exporter = asyncHandler(async (req, res) => {
  const lignes = await Journal.findAll({
    where: await conditions(req),
    include: INCLUDES,
    order: [['date_mouvement', 'DESC']],
    limit: MAX_EXPORT,
    subQuery: false,
  });

  const entetes = [
    'Date',
    'Opération',
    'Domaine',
    'N° inventaire',
    'Matériel',
    'Ancien détenteur',
    'Nouveau détenteur',
    'Ancien projet',
    'Nouveau projet',
    'Description',
    'Utilisateur',
  ];
  const corps = lignes.map((l) =>
    [
      l.date_mouvement ? new Date(l.date_mouvement).toISOString().replace('T', ' ').slice(0, 16) : '',
      l.type_mouvement,
      l.entite,
      l.materiel ? l.materiel.code_inventaire : '',
      l.materiel ? l.materiel.libelle : '',
      nom(l.ancienAgent),
      nom(l.nouvelAgent),
      l.ancienProjet ? l.ancienProjet.nom : '',
      l.nouveauProjet ? l.nouveauProjet.nom : '',
      l.commentaire,
      l.created_by,
    ]
      .map(cellule)
      .join(';')
  );

  const nomFichier = `journal-operations-${input.today()}.csv`;
  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${nomFichier}"`);
  res.send(`﻿${[entetes.join(';'), ...corps].join('\r\n')}`);
});
