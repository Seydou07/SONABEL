/**
 * Droits de l'interface. Ils reflètent la matrice appliquée par l'API,
 * qui reste seule garante de la sécurité : l'interface se contente de
 * masquer les actions non autorisées.
 */
const DROITS = {
  /** Créer des fiches et enregistrer des mouvements. */
  saisie: ['admin', 'manager', 'user'],
  /** Modifier des fiches, changer un statut, annuler un mouvement. */
  modification: ['admin', 'manager'],
  /** Supprimer, gérer les référentiels, l'organigramme et les comptes. */
  administration: ['admin'],
};

/**
 * @param {object|null} user
 * @param {'saisie'|'modification'|'administration'} droit
 */
export const peut = (user, droit) => Boolean(user) && DROITS[droit].includes(user.role);
