/**
 * Inventaire du parc matériel : consultation, fiche détaillée, saisie,
 * changement de statut et export.
 */
const {
  sequelize,
  Materiel,
  Affectation,
  DocumentAffectation,
  Agent,
  Unite,
  Projet,
  Localisation,
  EtatMateriel,
  PvReception,
  Journal,
} = require('../models');
const { STATUT_MATERIEL, STATUTS_MANUELS, ENTITE, ACTION } = require('../config/constants');
const { AppError, asyncHandler } = require('../utils/errors');
const { journaliser, differences } = require('../services/journal');
const { verifierAcces, uniteAutorisee } = require('../services/perimetre');
const { conditionsMateriel, includesListe } = require('../services/filtresMateriel');
const { designation } = require('../services/mouvements');
const input = require('../utils/input');

/** Préfixe des numéros d'inventaire générés automatiquement. */
const PREFIXE_INVENTAIRE = 'SNB';

/** Nombre maximal de lignes exportées en une fois. */
const MAX_EXPORT = 10000;

/** Colonnes autorisées pour le tri de la liste. */
const TRIS = ['code_inventaire', 'libelle', 'numero_serie', 'statut', 'date_acquisition', 'valeur', 'created_at'];

/** Champs modifiables suivis dans le journal. */
const CHAMPS_SUIVIS = [
  'code_inventaire',
  'libelle',
  'modele',
  'numero_serie',
  'type_id',
  'marque_id',
  'etat_id',
  'localisation_id',
  'unite_id',
  'projet_id',
  'pv_reception_id',
  'date_acquisition',
  'date_fin_garantie',
  'valeur',
  'fournisseur',
];

/** Lecture des champs du formulaire matériel. */
function lireFormulaire(body) {
  const data = {
    code_inventaire: input.text(body.code_inventaire, 50),
    libelle: input.text(body.libelle, 100),
    modele: input.text(body.modele, 100),
    numero_serie: input.text(body.numero_serie, 100),
    type_id: input.id(body.type_id),
    marque_id: input.id(body.marque_id),
    etat_id: input.id(body.etat_id),
    localisation_id: input.id(body.localisation_id),
    unite_id: input.id(body.unite_id),
    projet_id: input.id(body.projet_id),
    pv_reception_id: input.id(body.pv_reception_id),
    date_acquisition: input.date(body.date_acquisition),
    date_fin_garantie: input.date(body.date_fin_garantie),
    valeur: input.amount(body.valeur),
    fournisseur: input.text(body.fournisseur, 150),
    description: input.text(body.description, 5000),
  };
  input.requireFields(data, { libelle: 'Désignation', numero_serie: 'Numéro de série', type_id: 'Type' });
  if (data.code_inventaire) data.code_inventaire = data.code_inventaire.toUpperCase();
  return data;
}

/**
 * Charge un matériel et vérifie qu'il est dans le périmètre de
 * l'utilisateur : par son unité propriétaire, son projet d'acquisition ou
 * le service / projet qui le détient actuellement.
 */
async function chargerMateriel(req, options = {}) {
  const materiel = await Materiel.findByPk(req.params.id, options);
  if (!materiel) throw AppError.notFound('Matériel introuvable.');

  const enCours =
    materiel.affectationEnCours ||
    (await Affectation.findOne({
      where: { materiel_id: materiel.id, statut: 'en_cours' },
      attributes: ['unite_id', 'projet_id'],
    }));
  verifierAcces(
    req,
    { uniteId: materiel.unite_id, projetId: materiel.projet_id },
    { uniteId: enCours ? enCours.unite_id : null, projetId: enCours ? enCours.projet_id : null }
  );
  return materiel;
}

/** GET /api/materiels */
exports.lister = asyncHandler(async (req, res) => {
  const pagination = input.pagination(req.query, TRIS, 'created_at');
  const resultat = await Materiel.findAndCountAll({
    where: await conditionsMateriel(req),
    include: includesListe(),
    order: [[pagination.sort, pagination.direction], ['id', 'DESC']],
    limit: pagination.limit,
    offset: pagination.offset,
    distinct: true,
    subQuery: false,
  });
  res.json(input.paginated(resultat, pagination));
});

/** GET /api/materiels/export : liste complète filtrée, pour export Excel. */
exports.exporter = asyncHandler(async (req, res) => {
  const materiels = await Materiel.findAll({
    where: await conditionsMateriel(req),
    include: includesListe(),
    order: [['code_inventaire', 'ASC']],
    limit: MAX_EXPORT,
    subQuery: false,
  });
  res.json(materiels);
});

/** GET /api/materiels/:id : fiche complète avec historique des mouvements. */
exports.detail = asyncHandler(async (req, res) => {
  const materiel = await chargerMateriel(req, {
    include: [
      ...includesListe(),
      { model: PvReception, as: 'pv', attributes: ['id', 'numero_marche', 'objet', 'date_reception'] },
    ],
  });

  const [affectations, journal] = await Promise.all([
    Affectation.findAll({
      where: { materiel_id: materiel.id },
      include: [
        { model: Agent, as: 'agent', attributes: ['id', 'matricule', 'nom', 'prenom'] },
        { model: Unite, as: 'unite', attributes: ['id', 'nom', 'sigle'] },
        { model: Projet, as: 'projet', attributes: ['id', 'nom'] },
        { model: Localisation, as: 'localisation', attributes: ['id', 'nom'] },
        { model: EtatMateriel, as: 'etatSortie', attributes: ['id', 'libelle', 'couleur'] },
        { model: EtatMateriel, as: 'etatRetour', attributes: ['id', 'libelle', 'couleur'] },
        { model: DocumentAffectation, as: 'documents', attributes: ['id', 'nom_fichier', 'taille_fichier'] },
      ],
      order: [
        ['date_affectation', 'DESC'],
        ['id', 'DESC'],
      ],
    }),
    Journal.findAll({
      where: { materiel_id: materiel.id },
      order: [
        ['date_mouvement', 'DESC'],
        ['id', 'DESC'],
      ],
      limit: 100,
    }),
  ]);

  res.json({ ...materiel.get({ plain: true }), affectations, journal });
});

/** POST /api/materiels */
exports.creer = asyncHandler(async (req, res) => {
  const data = lireFormulaire(req.body);
  data.unite_id = uniteAutorisee(req, data.unite_id);
  if (!data.projet_id && req.perimetre.projetId) data.projet_id = req.perimetre.projetId;
  data.statut = STATUT_MATERIEL.EN_STOCK;

  const materiel = await sequelize.transaction(async (transaction) => {
    const cree = await Materiel.create(data, { transaction });

    // Numéro d'inventaire attribué automatiquement s'il n'a pas été saisi.
    if (!cree.code_inventaire) {
      const annee = new Date().getFullYear();
      await cree.update(
        { code_inventaire: `${PREFIXE_INVENTAIRE}-${annee}-${String(cree.id).padStart(5, '0')}` },
        { transaction }
      );
    }

    await journaliser(
      {
        entite: ENTITE.MATERIEL,
        action: ACTION.CREATION,
        commentaire: `Entrée dans le parc de ${designation(cree)}`,
        materielId: cree.id,
        uniteId: cree.unite_id,
        user: req.user,
      },
      { transaction }
    );
    return cree;
  });

  res.status(201).json(materiel);
});

/** PUT /api/materiels/:id */
exports.modifier = asyncHandler(async (req, res) => {
  const materiel = await chargerMateriel(req);
  const data = lireFormulaire(req.body);
  data.unite_id = uniteAutorisee(req, data.unite_id);
  if (!data.code_inventaire) data.code_inventaire = materiel.code_inventaire;

  const avant = materiel.get({ plain: true });
  await materiel.update(data);

  const details = differences(avant, data, CHAMPS_SUIVIS);
  if (Object.keys(details).length > 0) {
    await journaliser({
      entite: ENTITE.MATERIEL,
      action: ACTION.MODIFICATION,
      commentaire: `Mise à jour de la fiche de ${designation(materiel)}`,
      materielId: materiel.id,
      uniteId: materiel.unite_id,
      details,
      user: req.user,
    });
  }
  res.json(materiel);
});

/**
 * POST /api/materiels/:id/statut
 * Remise en stock, mise en réparation ou réforme d'un matériel non affecté.
 */
exports.changerStatut = asyncHandler(async (req, res) => {
  const statut = input.oneOf(req.body.statut, STATUTS_MANUELS);
  const motif = input.text(req.body.motif, 2000);
  if (!statut) throw AppError.badRequest('Statut invalide.');
  if (!motif) throw AppError.badRequest('Le motif du changement de statut est obligatoire.');

  const materiel = await chargerMateriel(req);
  if (materiel.statut === STATUT_MATERIEL.AFFECTE) {
    throw AppError.conflict('Ce matériel est affecté : enregistrez d’abord son retour.');
  }
  if (materiel.statut === statut) throw AppError.badRequest('Le matériel a déjà ce statut.');

  const ancienStatut = materiel.statut;
  await materiel.update({
    statut,
    localisation_id: input.id(req.body.localisation_id) || materiel.localisation_id,
  });

  await journaliser({
    entite: ENTITE.MATERIEL,
    action: ACTION.CHANGEMENT_STATUT,
    commentaire: `${designation(materiel)} : ${motif}`,
    materielId: materiel.id,
    uniteId: materiel.unite_id,
    details: { statut: { ancien: ancienStatut, nouveau: statut } },
    user: req.user,
  });
  res.json(materiel);
});

/**
 * DELETE /api/materiels/:id
 * Réservé aux fiches saisies par erreur : un matériel ayant déjà connu
 * des mouvements doit être réformé, afin de conserver sa traçabilité.
 */
exports.supprimer = asyncHandler(async (req, res) => {
  const materiel = await chargerMateriel(req);
  const mouvements = await Affectation.count({ where: { materiel_id: materiel.id } });
  if (mouvements > 0) {
    throw AppError.conflict(
      'Ce matériel a déjà fait l’objet de mouvements : il ne peut pas être supprimé. Utilisez la réforme.'
    );
  }

  await materiel.destroy();
  await journaliser({
    entite: ENTITE.MATERIEL,
    action: ACTION.SUPPRESSION,
    commentaire: `Suppression de la fiche ${designation(materiel)} (n° de série ${materiel.numero_serie})`,
    uniteId: materiel.unite_id,
    user: req.user,
  });
  res.status(204).end();
});
