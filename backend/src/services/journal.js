/**
 * Écriture dans le journal des opérations.
 *
 * Toutes les opérations métier passent par `journaliser` afin de garantir
 * une piste d'audit homogène. L'écriture participe à la transaction en
 * cours lorsqu'elle est fournie.
 */
const { Journal } = require('../models');
const { LIBELLE_ACTION } = require('../config/constants');

/**
 * @param {object} entree
 * @param {string} entree.entite        Entité concernée (ENTITE.*)
 * @param {string} entree.action        Action réalisée (ACTION.*)
 * @param {string} entree.commentaire   Description lisible de l'opération
 * @param {object} [entree.user]        Utilisateur connecté (req.user)
 * @param {number} [entree.materielId]
 * @param {number} [entree.ancienAgentId]
 * @param {number} [entree.nouvelAgentId]
 * @param {number} [entree.ancienProjetId]
 * @param {number} [entree.nouveauProjetId]
 * @param {number} [entree.uniteId]
 * @param {object} [entree.details]     Détail des changements
 * @param {object} [options]            Options Sequelize (transaction)
 */
async function journaliser(entree, options = {}) {
  return Journal.create(
    {
      entite: entree.entite,
      action: entree.action,
      type_mouvement: LIBELLE_ACTION[entree.action] || entree.action,
      commentaire: entree.commentaire,
      materiel_id: entree.materielId || null,
      ancien_agent_id: entree.ancienAgentId || null,
      nouvel_agent_id: entree.nouvelAgentId || null,
      ancien_projet_id: entree.ancienProjetId || null,
      nouveau_projet_id: entree.nouveauProjetId || null,
      unite_id: entree.uniteId || null,
      details: entree.details && Object.keys(entree.details).length > 0 ? entree.details : null,
      created_by: entree.user ? entree.user.username : 'système',
      date_mouvement: new Date(),
    },
    { transaction: options.transaction }
  );
}

/**
 * Compare deux états d'un objet et retourne les champs modifiés sous la
 * forme { champ: { ancien, nouveau } }.
 * @param {object} avant
 * @param {object} apres
 * @param {string[]} champs Champs à comparer
 */
function differences(avant, apres, champs) {
  const normalise = (value) => (value === undefined || value === null || value === '' ? null : String(value));
  return champs.reduce((acc, champ) => {
    if (!(champ in apres)) return acc;
    const ancien = normalise(avant[champ]);
    const nouveau = normalise(apres[champ]);
    // Deux valeurs numériques équivalentes ("1500.00" et 1500) ne sont pas une modification.
    const memeNombre =
      ancien !== null && nouveau !== null && !Number.isNaN(Number(ancien)) && Number(ancien) === Number(nouveau);
    if (ancien !== nouveau && !memeNombre) acc[champ] = { ancien, nouveau };
    return acc;
  }, {});
}

module.exports = { journaliser, differences };
