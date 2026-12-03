/**
 * Constantes métier partagées par l'ensemble de l'API.
 * Les libellés affichés à l'écran sont définis côté interface.
 */

/** Rôles applicatifs. */
const ROLES = Object.freeze({
  ADMIN: 'admin', // Administrateur : accès complet, gestion des utilisateurs et des référentiels
  MANAGER: 'manager', // Gestionnaire : saisie, modification et mouvements dans son périmètre
  USER: 'user', // Opérateur : consultation, saisie et mouvements dans son périmètre
});

/**
 * Cycle de vie d'un matériel.
 *  - en_stock      : disponible en magasin, peut être affecté
 *  - affecte       : en service, détenu par un agent / un service / un projet
 *  - en_reparation : indisponible, en atelier ou chez le prestataire
 *  - reforme       : sorti définitivement du parc actif
 */
const STATUT_MATERIEL = Object.freeze({
  EN_STOCK: 'en_stock',
  AFFECTE: 'affecte',
  EN_REPARATION: 'en_reparation',
  REFORME: 'reforme',
});

/** Statuts qu'un utilisateur peut positionner manuellement (hors affectation). */
const STATUTS_MANUELS = [
  STATUT_MATERIEL.EN_STOCK,
  STATUT_MATERIEL.EN_REPARATION,
  STATUT_MATERIEL.REFORME,
];

/** Statut d'une affectation (mouvement de sortie). */
const STATUT_AFFECTATION = Object.freeze({
  EN_COURS: 'en_cours',
  TERMINE: 'termine',
  ANNULE: 'annule',
});

/** Statut d'un projet. */
const STATUT_PROJET = Object.freeze({
  EN_COURS: 'en_cours',
  TERMINE: 'termine',
  SUSPENDU: 'suspendu',
  ANNULE: 'annule',
});

/** Niveaux de l'organigramme. */
const TYPES_UNITE = ['direction', 'departement', 'division', 'service', 'cellule', 'agence'];

/** Natures de localisation. */
const TYPES_LOCALISATION = ['magasin', 'bureau', 'site'];

/** Entités tracées dans le journal des opérations. */
const ENTITE = Object.freeze({
  MATERIEL: 'materiel',
  AFFECTATION: 'affectation',
  AGENT: 'agent',
  PROJET: 'projet',
  PV: 'pv',
  UNITE: 'unite',
  REFERENTIEL: 'referentiel',
  UTILISATEUR: 'utilisateur',
});

/** Actions tracées dans le journal des opérations. */
const ACTION = Object.freeze({
  CREATION: 'creation',
  MODIFICATION: 'modification',
  SUPPRESSION: 'suppression',
  AFFECTATION: 'affectation',
  RETOUR: 'retour',
  TRANSFERT: 'transfert',
  CHANGEMENT_STATUT: 'changement_statut',
  ANNULATION: 'annulation',
});

/** Libellés historiques stockés dans la colonne `type_mouvement`. */
const LIBELLE_ACTION = Object.freeze({
  creation: 'Création',
  modification: 'Modification',
  suppression: 'Suppression',
  affectation: 'Affectation',
  retour: 'Retour',
  transfert: 'Transfert',
  changement_statut: 'Changement de statut',
  annulation: 'Annulation',
});

module.exports = {
  ROLES,
  STATUT_MATERIEL,
  STATUTS_MANUELS,
  STATUT_AFFECTATION,
  STATUT_PROJET,
  TYPES_UNITE,
  TYPES_LOCALISATION,
  ENTITE,
  ACTION,
  LIBELLE_ACTION,
};
