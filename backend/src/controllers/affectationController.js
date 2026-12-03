/**
 * Mouvements de matériel : liste et fiche des affectations, sortie,
 * retour, transfert, annulation et consultation des PV de remise.
 */
const path = require('path');
const { Op } = require('sequelize');
const {
  Affectation,
  DocumentAffectation,
  Materiel,
  Agent,
  Unite,
  Projet,
  Localisation,
  EtatMateriel,
  TypeMateriel,
  Marque,
} = require('../models');
const { STATUT_AFFECTATION } = require('../config/constants');
const { AppError, asyncHandler } = require('../utils/errors');
const { unitesFiltrees, projetFiltre, verifierAcces } = require('../services/perimetre');
const mouvements = require('../services/mouvements');
const { envoyerFichier } = require('../middleware/upload');
const input = require('../utils/input');

const TRIS = ['date_affectation', 'date_retour', 'date_retour_effective', 'created_at'];

/** Inclusions d'une ligne de mouvement. */
const INCLUDES = () => [
  {
    model: Materiel,
    as: 'materiel',
    attributes: ['id', 'code_inventaire', 'libelle', 'numero_serie', 'statut', 'unite_id'],
    include: [
      { model: TypeMateriel, as: 'type', attributes: ['id', 'nom'] },
      { model: Marque, as: 'marque', attributes: ['id', 'nom'] },
    ],
  },
  { model: Agent, as: 'agent', attributes: ['id', 'matricule', 'nom', 'prenom'] },
  { model: Unite, as: 'unite', attributes: ['id', 'nom', 'sigle'] },
  { model: Projet, as: 'projet', attributes: ['id', 'nom'] },
  { model: Localisation, as: 'localisation', attributes: ['id', 'nom'] },
  { model: EtatMateriel, as: 'etatSortie', attributes: ['id', 'libelle', 'couleur'] },
  { model: EtatMateriel, as: 'etatRetour', attributes: ['id', 'libelle', 'couleur'] },
];

/** Contrôle d'accès d'un utilisateur à une affectation (service, projet ou matériel). */
function verifierAffectation(req, affectation, materielUniteId = null) {
  verifierAcces(
    req,
    { uniteId: affectation.unite_id, projetId: affectation.projet_id },
    { uniteId: materielUniteId }
  );
}

/** GET /api/affectations */
exports.lister = asyncHandler(async (req, res) => {
  const q = req.query;
  const pagination = input.pagination(q, TRIS, 'date_affectation');
  const conditions = [];

  const statut = input.oneOf(q.statut, Object.values(STATUT_AFFECTATION));
  if (statut) conditions.push({ statut });

  if (input.bool(q.en_retard)) {
    conditions.push({
      statut: STATUT_AFFECTATION.EN_COURS,
      date_retour: { [Op.lt]: input.today() },
    });
  }

  ['agent_id', 'materiel_id', 'localisation_id'].forEach((champ) => {
    const valeur = input.id(q[champ]);
    if (valeur) conditions.push({ [champ]: valeur });
  });

  const unites = await unitesFiltrees(req);
  if (unites) conditions.push({ [Op.or]: [{ unite_id: unites }, { '$materiel.unite_id$': unites }] });

  const projetId = projetFiltre(req);
  if (projetId) conditions.push({ projet_id: projetId });

  const dateDebut = input.date(q.date_debut);
  const dateFin = input.date(q.date_fin);
  if (dateDebut) conditions.push({ date_affectation: { [Op.gte]: dateDebut } });
  if (dateFin) conditions.push({ date_affectation: { [Op.lte]: dateFin } });

  if (q.q) {
    const motif = input.likePattern(q.q);
    conditions.push({
      [Op.or]: [
        { '$materiel.libelle$': { [Op.like]: motif } },
        { '$materiel.numero_serie$': { [Op.like]: motif } },
        { '$materiel.code_inventaire$': { [Op.like]: motif } },
        { '$agent.nom$': { [Op.like]: motif } },
        { '$agent.prenom$': { [Op.like]: motif } },
        { '$agent.matricule$': { [Op.like]: motif } },
      ],
    });
  }

  const resultat = await Affectation.findAndCountAll({
    where: conditions.length > 0 ? { [Op.and]: conditions } : {},
    include: INCLUDES(),
    order: [[pagination.sort, pagination.direction], ['id', 'DESC']],
    limit: pagination.limit,
    offset: pagination.offset,
    distinct: true,
    subQuery: false,
  });
  res.json(input.paginated(resultat, pagination));
});

/** GET /api/affectations/:id */
exports.detail = asyncHandler(async (req, res) => {
  const affectation = await Affectation.findByPk(req.params.id, {
    include: [
      ...INCLUDES(),
      { model: DocumentAffectation, as: 'documents', attributes: ['id', 'nom_fichier', 'taille_fichier', 'type_mime'] },
    ],
  });
  if (!affectation) throw AppError.notFound('Affectation introuvable.');
  verifierAffectation(req, affectation, affectation.materiel ? affectation.materiel.unite_id : null);
  res.json(affectation);
});

/** Charge une affectation (sans relations) pour un contrôle d'accès avant mouvement. */
const controleurAffectation = (req) => async (affectation) => {
  const materiel = await Materiel.findByPk(affectation.materiel_id, { attributes: ['unite_id'] });
  verifierAffectation(req, affectation, materiel ? materiel.unite_id : null);
};

/** POST /api/affectations : sortie d'un ou plusieurs matériels. */
exports.sortie = asyncHandler(async (req, res) => {
  const ids = await mouvements.sortie(req.body, {
    user: req.user,
    fichier: req.file,
    verifierMateriel: (materiel) => verifierAcces(req, { uniteId: materiel.unite_id, projetId: materiel.projet_id }),
  });
  res.status(201).json({ ids, message: `${ids.length} matériel(s) affecté(s).` });
});

/** POST /api/affectations/:id/retour */
exports.retour = asyncHandler(async (req, res) => {
  const verifier = controleurAffectation(req);
  const affectation = await Affectation.findByPk(req.params.id);
  if (!affectation) throw AppError.notFound('Affectation introuvable.');
  await verifier(affectation);

  await mouvements.retour(req.params.id, req.body, { user: req.user });
  res.json({ message: 'Retour enregistré.' });
});

/** POST /api/affectations/:id/transfert */
exports.transfert = asyncHandler(async (req, res) => {
  const affectation = await Affectation.findByPk(req.params.id);
  if (!affectation) throw AppError.notFound('Affectation introuvable.');
  await controleurAffectation(req)(affectation);

  const id = await mouvements.transfert(req.params.id, req.body, {
    user: req.user,
    fichier: req.file,
  });
  res.status(201).json({ id, message: 'Transfert enregistré.' });
});

/** POST /api/affectations/:id/annulation */
exports.annulation = asyncHandler(async (req, res) => {
  const affectation = await Affectation.findByPk(req.params.id);
  if (!affectation) throw AppError.notFound('Affectation introuvable.');
  await controleurAffectation(req)(affectation);

  await mouvements.annulation(req.params.id, req.body, { user: req.user });
  res.json({ message: 'Affectation annulée.' });
});

/** PUT /api/affectations/:id : mise à jour de la date de retour prévue et du commentaire. */
exports.modifier = asyncHandler(async (req, res) => {
  const affectation = await Affectation.findByPk(req.params.id);
  if (!affectation) throw AppError.notFound('Affectation introuvable.');
  await controleurAffectation(req)(affectation);
  if (affectation.statut !== STATUT_AFFECTATION.EN_COURS) {
    throw AppError.conflict('Seule une affectation en cours peut être modifiée.');
  }

  const dateRetour = input.date(req.body.date_retour);
  if (dateRetour && dateRetour < affectation.date_affectation) {
    throw AppError.badRequest('La date de retour prévue doit être postérieure à la date de sortie.');
  }
  await affectation.update({ date_retour: dateRetour, commentaire: input.text(req.body.commentaire, 2000) });
  res.json(affectation);
});

/** GET /api/affectations/:id/documents/:documentId */
exports.document = asyncHandler(async (req, res) => {
  const document = await DocumentAffectation.findOne({
    where: { id: req.params.documentId, affectation_id: req.params.id },
    include: [{ model: Affectation, as: 'affectation' }],
  });
  if (!document) throw AppError.notFound('Document introuvable.');
  await controleurAffectation(req)(document.affectation);

  envoyerFichier(
    res,
    mouvements.DOSSIER_DOCUMENTS,
    document.nom_fichier,
    `PV-remise-${document.affectation_id}${path.extname(document.nom_fichier)}`,
    input.bool(req.query.inline, false)
  );
});
