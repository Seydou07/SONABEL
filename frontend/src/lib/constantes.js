/**
 * Libellés et codes couleur des valeurs métier.
 * Les codes (clés) correspondent aux valeurs renvoyées par l'API.
 */

/** Tons disponibles pour les badges (voir components/ui/Badge). */
export const TON = {
  NEUTRE: 'neutre',
  SUCCES: 'succes',
  INFO: 'info',
  ALERTE: 'alerte',
  DANGER: 'danger',
};

export const STATUTS_MATERIEL = {
  en_stock: { libelle: 'En stock', ton: TON.INFO },
  affecte: { libelle: 'Affecté', ton: TON.SUCCES },
  en_reparation: { libelle: 'En réparation', ton: TON.ALERTE },
  reforme: { libelle: 'Réformé', ton: TON.NEUTRE },
};

export const STATUTS_AFFECTATION = {
  en_cours: { libelle: 'En cours', ton: TON.SUCCES },
  termine: { libelle: 'Clôturée', ton: TON.NEUTRE },
  annule: { libelle: 'Annulée', ton: TON.DANGER },
};

export const STATUTS_PROJET = {
  en_cours: { libelle: 'En cours', ton: TON.SUCCES },
  suspendu: { libelle: 'Suspendu', ton: TON.ALERTE },
  termine: { libelle: 'Terminé', ton: TON.NEUTRE },
  annule: { libelle: 'Annulé', ton: TON.DANGER },
};

export const ROLES = {
  admin: { libelle: 'Administrateur', description: 'Accès complet, gestion des comptes et des référentiels' },
  manager: { libelle: 'Gestionnaire', description: 'Saisie, modification et mouvements dans son périmètre' },
  user: { libelle: 'Opérateur', description: 'Consultation, saisie et mouvements dans son périmètre' },
};

export const TYPES_UNITE = {
  direction: 'Direction',
  departement: 'Département',
  division: 'Division',
  service: 'Service',
  cellule: 'Cellule',
  agence: 'Agence',
};

export const TYPES_LOCALISATION = {
  magasin: 'Magasin',
  bureau: 'Bureau',
  site: 'Site d’exploitation',
};

export const ENTITES_JOURNAL = {
  materiel: 'Matériel',
  affectation: 'Affectation',
  agent: 'Agent',
  projet: 'Projet',
  pv: 'PV de réception',
  unite: 'Organigramme',
  referentiel: 'Référentiel',
  utilisateur: 'Utilisateur',
};

export const ACTIONS_JOURNAL = {
  creation: { libelle: 'Création', ton: TON.INFO },
  modification: { libelle: 'Modification', ton: TON.NEUTRE },
  suppression: { libelle: 'Suppression', ton: TON.DANGER },
  affectation: { libelle: 'Affectation', ton: TON.SUCCES },
  retour: { libelle: 'Retour', ton: TON.INFO },
  transfert: { libelle: 'Transfert', ton: TON.SUCCES },
  changement_statut: { libelle: 'Changement de statut', ton: TON.ALERTE },
  annulation: { libelle: 'Annulation', ton: TON.DANGER },
};

/** Libellés des champs cités dans le détail des modifications du journal. */
export const LIBELLES_CHAMPS = {
  code_inventaire: 'N° d’inventaire',
  libelle: 'Désignation',
  modele: 'Modèle',
  numero_serie: 'N° de série',
  type_id: 'Type',
  marque_id: 'Marque',
  etat_id: 'État',
  localisation_id: 'Localisation',
  unite_id: 'Unité',
  projet_id: 'Projet',
  pv_reception_id: 'PV de réception',
  date_acquisition: 'Date d’acquisition',
  date_fin_garantie: 'Fin de garantie',
  valeur: 'Valeur',
  fournisseur: 'Fournisseur',
  statut: 'Statut',
  matricule: 'Matricule',
  nom: 'Nom',
  prenom: 'Prénom',
  telephone: 'Téléphone',
  email: 'Courriel',
  fonction_id: 'Fonction',
  actif: 'Actif',
  date_debut: 'Date de début',
  date_fin: 'Date de fin',
  budget: 'Budget',
  responsable_id: 'Responsable',
};

/** Nombre de lignes par page proposé dans les listes. */
export const TAILLES_PAGE = [25, 50, 100];
