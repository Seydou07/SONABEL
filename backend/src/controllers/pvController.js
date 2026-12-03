/**
 * Procès-verbaux de réception : enregistrement des marchés réceptionnés,
 * archivage du document signé et rattachement du matériel reçu.
 */
const path = require('path');
const { Op } = require('sequelize');
const { sequelize, PvReception, Projet, Agent, Unite, Materiel, TypeMateriel } = require('../models');
const { ENTITE, ACTION } = require('../config/constants');
const { AppError, asyncHandler } = require('../utils/errors');
const { journaliser } = require('../services/journal');
const { unitesFiltrees, projetFiltre, verifierAcces, uniteAutorisee } = require('../services/perimetre');
const { supprimerFichier, envoyerFichier } = require('../middleware/upload');
const input = require('../utils/input');

/** Sous-dossier de stockage des PV de réception. */
const DOSSIER = 'pv';
const TRIS = ['date_reception', 'numero_marche', 'created_at'];

const INCLUDES = [
  { model: Projet, as: 'projet', attributes: ['id', 'nom'] },
  { model: Agent, as: 'agent', attributes: ['id', 'matricule', 'nom', 'prenom'] },
  { model: Unite, as: 'unite', attributes: ['id', 'nom', 'sigle'] },
];

function lireFormulaire(body) {
  const data = {
    numero_marche: input.text(body.numero_marche, 50),
    objet: input.text(body.objet, 2000),
    date_reception: input.date(body.date_reception),
    lieu: input.text(body.lieu, 200),
    observations: input.text(body.observations, 5000),
    projet_id: input.id(body.projet_id),
    agent_id: input.id(body.agent_id),
    unite_id: input.id(body.unite_id),
  };
  input.requireFields(data, {
    numero_marche: 'Numéro de marché',
    objet: 'Objet',
    date_reception: 'Date de réception',
  });
  return data;
}

async function chargerPv(req, options = {}) {
  const pv = await PvReception.findByPk(req.params.id, options);
  if (!pv) throw AppError.notFound('Procès-verbal introuvable.');
  verifierAcces(req, { uniteId: pv.unite_id, projetId: pv.projet_id });
  return pv;
}

/** GET /api/pv */
exports.lister = asyncHandler(async (req, res) => {
  const q = req.query;
  const pagination = input.pagination(q, TRIS, 'date_reception');
  const conditions = [];

  if (q.q) {
    const motif = input.likePattern(q.q);
    conditions.push({ [Op.or]: [{ numero_marche: { [Op.like]: motif } }, { objet: { [Op.like]: motif } }] });
  }
  const unites = await unitesFiltrees(req);
  if (unites) conditions.push({ unite_id: unites });
  const projetId = projetFiltre(req);
  if (projetId) conditions.push({ projet_id: projetId });

  const dateDebut = input.date(q.date_debut);
  const dateFin = input.date(q.date_fin);
  if (dateDebut) conditions.push({ date_reception: { [Op.gte]: dateDebut } });
  if (dateFin) conditions.push({ date_reception: { [Op.lte]: dateFin } });

  const resultat = await PvReception.findAndCountAll({
    where: conditions.length > 0 ? { [Op.and]: conditions } : {},
    attributes: {
      include: [
        [
          sequelize.literal('(SELECT COUNT(*) FROM materiels m WHERE m.pv_reception_id = `PvReception`.`id`)'),
          'nb_materiels',
        ],
      ],
    },
    include: INCLUDES,
    order: [[pagination.sort, pagination.direction], ['id', 'DESC']],
    limit: pagination.limit,
    offset: pagination.offset,
    distinct: true,
  });
  res.json(input.paginated(resultat, pagination));
});

/** GET /api/pv/:id */
exports.detail = asyncHandler(async (req, res) => {
  const pv = await chargerPv(req, {
    include: [
      ...INCLUDES,
      {
        model: Materiel,
        as: 'materiels',
        attributes: ['id', 'code_inventaire', 'libelle', 'numero_serie', 'statut'],
        include: [{ model: TypeMateriel, as: 'type', attributes: ['nom'] }],
      },
    ],
  });
  res.json(pv);
});

/** POST /api/pv (multipart : champ « fichier » facultatif) */
exports.creer = asyncHandler(async (req, res) => {
  const data = lireFormulaire(req.body);
  data.unite_id = uniteAutorisee(req, data.unite_id);
  if (req.file) {
    data.fichier = req.file.filename;
    data.fichier_original = req.file.originalname;
  }

  const pv = await PvReception.create(data);
  await journaliser({
    entite: ENTITE.PV,
    action: ACTION.CREATION,
    commentaire: `Enregistrement du PV de réception du marché ${pv.numero_marche}`,
    nouveauProjetId: pv.projet_id,
    uniteId: pv.unite_id,
    user: req.user,
  });
  res.status(201).json(pv);
});

/** PUT /api/pv/:id (multipart : un nouveau fichier remplace l'ancien) */
exports.modifier = asyncHandler(async (req, res) => {
  const pv = await chargerPv(req);
  const data = lireFormulaire(req.body);
  data.unite_id = uniteAutorisee(req, data.unite_id);

  const ancienFichier = pv.fichier;
  if (req.file) {
    data.fichier = req.file.filename;
    data.fichier_original = req.file.originalname;
  }

  await pv.update(data);
  if (req.file && ancienFichier) supprimerFichier(DOSSIER, ancienFichier);

  await journaliser({
    entite: ENTITE.PV,
    action: ACTION.MODIFICATION,
    commentaire: `Mise à jour du PV de réception du marché ${pv.numero_marche}${req.file ? ' (document remplacé)' : ''}`,
    nouveauProjetId: pv.projet_id,
    uniteId: pv.unite_id,
    user: req.user,
  });
  res.json(pv);
});

/** DELETE /api/pv/:id */
exports.supprimer = asyncHandler(async (req, res) => {
  const pv = await chargerPv(req);

  await sequelize.transaction(async (transaction) => {
    await Materiel.update({ pv_reception_id: null }, { where: { pv_reception_id: pv.id }, transaction });
    await pv.destroy({ transaction });
    await journaliser(
      {
        entite: ENTITE.PV,
        action: ACTION.SUPPRESSION,
        commentaire: `Suppression du PV de réception du marché ${pv.numero_marche}`,
        uniteId: pv.unite_id,
        user: req.user,
      },
      { transaction }
    );
  });
  supprimerFichier(DOSSIER, pv.fichier);
  res.status(204).end();
});

/** GET /api/pv/:id/fichier[?inline=1] */
exports.fichier = asyncHandler(async (req, res) => {
  const pv = await chargerPv(req);
  if (!pv.fichier) throw AppError.notFound('Aucun document n’est joint à ce PV.');
  const nom = pv.fichier_original || `PV-${pv.numero_marche}${path.extname(pv.fichier)}`;
  envoyerFichier(res, DOSSIER, pv.fichier, nom, input.bool(req.query.inline, false));
});

exports.DOSSIER = DOSSIER;
