/**
 * Référentiels : types de matériel, marques, états physiques, fonctions
 * et localisations.
 *
 * Les cinq référentiels partagent le même fonctionnement (liste, création,
 * modification, suppression) ; leur comportement est décrit par la table
 * RESSOURCES ci-dessous. La suppression est refusée tant qu'un élément
 * est utilisé.
 */
const { Op } = require('sequelize');
const {
  sequelize,
  TypeMateriel,
  Marque,
  EtatMateriel,
  Fonction,
  Localisation,
  Unite,
  Projet,
  Materiel,
  Agent,
  Affectation,
} = require('../models');
const { ENTITE, ACTION, TYPES_LOCALISATION, STATUT_PROJET } = require('../config/constants');
const { AppError, asyncHandler } = require('../utils/errors');
const { journaliser } = require('../services/journal');
const input = require('../utils/input');

/**
 * Description des référentiels.
 *  - champs : nom du champ -> lecteur de valeur
 *  - requis : champs obligatoires et leur libellé
 *  - utilisation : [modèle, colonne] référençant l'élément (blocage de suppression)
 *  - compteur : sous-requête SQL comptant les matériels rattachés
 */
const RESSOURCES = {
  types: {
    model: TypeMateriel,
    titre: 'Types de matériel',
    champs: { nom: (v) => input.text(v, 100) },
    requis: { nom: 'Nom' },
    ordre: 'nom',
    utilisation: [[Materiel, 'type_id']],
    compteur: 'SELECT COUNT(*) FROM materiels m WHERE m.type_id = `TypeMateriel`.`id`',
  },
  marques: {
    model: Marque,
    titre: 'Marques',
    champs: {
      nom: (v) => input.text(v, 100),
      type: (v) => input.text(v, 100),
      description: (v) => input.text(v, 2000),
    },
    requis: { nom: 'Nom' },
    ordre: 'nom',
    utilisation: [[Materiel, 'marque_id']],
    compteur: 'SELECT COUNT(*) FROM materiels m WHERE m.marque_id = `Marque`.`id`',
  },
  etats: {
    model: EtatMateriel,
    titre: 'États physiques',
    champs: {
      libelle: (v) => input.text(v, 50),
      couleur: (v) => (/^#[0-9a-fA-F]{6}$/.test(v || '') ? v : null),
      description: (v) => input.text(v, 2000),
    },
    requis: { libelle: 'Libellé' },
    ordre: 'libelle',
    utilisation: [
      [Materiel, 'etat_id'],
      [Affectation, 'etat_sortie'],
      [Affectation, 'etat_retour'],
    ],
    compteur: 'SELECT COUNT(*) FROM materiels m WHERE m.etat_id = `EtatMateriel`.`id`',
  },
  fonctions: {
    model: Fonction,
    titre: 'Fonctions',
    champs: { nom: (v) => input.text(v, 100), description: (v) => input.text(v, 2000) },
    requis: { nom: 'Nom' },
    ordre: 'nom',
    utilisation: [[Agent, 'fonction_id']],
    compteur: 'SELECT COUNT(*) FROM agents a WHERE a.fonction_id = `Fonction`.`id`',
  },
  localisations: {
    model: Localisation,
    titre: 'Localisations',
    champs: {
      nom: (v) => input.text(v, 100),
      type_localisation: (v) => input.oneOf(v, TYPES_LOCALISATION) || 'magasin',
      adresse: (v) => input.text(v, 200),
      ville: (v) => input.text(v, 100),
      pays: (v) => input.text(v, 100),
      description: (v) => input.text(v, 2000),
      unite_id: (v) => input.id(v),
    },
    requis: { nom: 'Nom' },
    ordre: 'nom',
    include: [{ model: Unite, as: 'unite', attributes: ['id', 'nom', 'sigle'] }],
    utilisation: [
      [Materiel, 'localisation_id'],
      [Affectation, 'localisation_id'],
    ],
    compteur: 'SELECT COUNT(*) FROM materiels m WHERE m.localisation_id = `Localisation`.`id`',
  },
};

/** Retourne la description du référentiel demandé dans l'URL. */
function ressource(req) {
  const conf = RESSOURCES[req.params.ressource];
  if (!conf) throw AppError.notFound('Référentiel inconnu.');
  return conf;
}

/** Applique les lecteurs de champs au corps de la requête. */
function lireFormulaire(conf, body) {
  const data = Object.fromEntries(Object.entries(conf.champs).map(([champ, lire]) => [champ, lire(body[champ])]));
  input.requireFields(data, conf.requis);
  return data;
}

/** GET /api/referentiels : toutes les listes de valeurs utiles aux formulaires. */
exports.listesDeValeurs = asyncHandler(async (req, res) => {
  const projetWhere = req.perimetre.projetId ? { id: req.perimetre.projetId } : {};
  const [types, marques, etats, fonctions, localisations, unites, projets] = await Promise.all([
    TypeMateriel.findAll({ attributes: ['id', 'nom'], order: [['nom', 'ASC']] }),
    Marque.findAll({ attributes: ['id', 'nom'], order: [['nom', 'ASC']] }),
    EtatMateriel.findAll({ attributes: ['id', 'libelle', 'couleur'], order: [['libelle', 'ASC']] }),
    Fonction.findAll({ attributes: ['id', 'nom'], order: [['nom', 'ASC']] }),
    Localisation.findAll({ attributes: ['id', 'nom', 'ville', 'type_localisation'], order: [['nom', 'ASC']] }),
    Unite.findAll({ attributes: ['id', 'code', 'nom', 'sigle', 'type_unite', 'parent_id'], order: [['nom', 'ASC']] }),
    Projet.findAll({
      where: projetWhere,
      attributes: ['id', 'nom', 'statut'],
      order: [
        [sequelize.literal(`statut = '${STATUT_PROJET.EN_COURS}'`), 'DESC'],
        ['nom', 'ASC'],
      ],
    }),
  ]);
  res.json({ types, marques, etats, fonctions, localisations, unites, projets });
});

/** GET /api/referentiels/:ressource */
exports.lister = asyncHandler(async (req, res) => {
  const conf = ressource(req);
  const champTexte = conf.requis.libelle ? 'libelle' : 'nom';
  const where = req.query.q ? { [champTexte]: { [Op.like]: input.likePattern(req.query.q) } } : {};

  const elements = await conf.model.findAll({
    where,
    include: conf.include || [],
    attributes: { include: [[sequelize.literal(`(${conf.compteur})`), 'nb_utilisations']] },
    order: [[conf.ordre, 'ASC']],
  });
  res.json(elements);
});

/** POST /api/referentiels/:ressource */
exports.creer = asyncHandler(async (req, res) => {
  const conf = ressource(req);
  const element = await conf.model.create(lireFormulaire(conf, req.body));
  await journaliser({
    entite: ENTITE.REFERENTIEL,
    action: ACTION.CREATION,
    commentaire: `${conf.titre} : création de « ${element.nom || element.libelle} »`,
    user: req.user,
  });
  res.status(201).json(element);
});

/** PUT /api/referentiels/:ressource/:id */
exports.modifier = asyncHandler(async (req, res) => {
  const conf = ressource(req);
  const element = await conf.model.findByPk(req.params.id);
  if (!element) throw AppError.notFound();

  await element.update(lireFormulaire(conf, req.body));
  await journaliser({
    entite: ENTITE.REFERENTIEL,
    action: ACTION.MODIFICATION,
    commentaire: `${conf.titre} : modification de « ${element.nom || element.libelle} »`,
    user: req.user,
  });
  res.json(element);
});

/** DELETE /api/referentiels/:ressource/:id */
exports.supprimer = asyncHandler(async (req, res) => {
  const conf = ressource(req);
  const element = await conf.model.findByPk(req.params.id);
  if (!element) throw AppError.notFound();

  const usages = await Promise.all(
    conf.utilisation.map(([model, colonne]) => model.count({ where: { [colonne]: element.id } }))
  );
  const total = usages.reduce((a, b) => a + b, 0);
  if (total > 0) {
    throw AppError.conflict(
      `Suppression impossible : « ${element.nom || element.libelle} » est utilisé par ${total} enregistrement(s). ` +
        'Modifiez d’abord les éléments concernés.'
    );
  }

  await element.destroy();
  await journaliser({
    entite: ENTITE.REFERENTIEL,
    action: ACTION.SUPPRESSION,
    commentaire: `${conf.titre} : suppression de « ${element.nom || element.libelle} »`,
    user: req.user,
  });
  res.status(204).end();
});
