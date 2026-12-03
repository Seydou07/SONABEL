/**
 * Périmètre de données d'un utilisateur.
 *
 * Règles :
 *  - un administrateur voit l'ensemble du parc et peut filtrer librement ;
 *  - un utilisateur rattaché à une unité voit cette unité et toutes ses
 *    sous-unités (selon l'organigramme) ;
 *  - un utilisateur rattaché uniquement à un projet ne voit que ce projet ;
 *  - un utilisateur sans rattachement voit l'ensemble du parc (services
 *    centraux).
 *
 * Les filtres demandés par l'utilisateur (?unite_id=, ?projet_id=) sont
 * toujours restreints à son périmètre : ils ne peuvent pas l'élargir.
 */
const { Unite } = require('../models');
const { ROLES } = require('../config/constants');
const { AppError } = require('../utils/errors');
const input = require('../utils/input');

/** Identifiant impossible utilisé pour produire un filtre ne retournant rien. */
const AUCUN = [0];

/**
 * Retourne l'identifiant de l'unité et ceux de toutes ses sous-unités.
 * @param {number} uniteId
 * @returns {Promise<number[]>}
 */
async function uniteEtSousUnites(uniteId) {
  const unites = await Unite.findAll({ attributes: ['id', 'parent_id'], raw: true });
  const enfantsParParent = new Map();
  unites.forEach((u) => {
    if (!enfantsParParent.has(u.parent_id)) enfantsParParent.set(u.parent_id, []);
    enfantsParParent.get(u.parent_id).push(u.id);
  });

  const resultat = [];
  const aVisiter = [uniteId];
  const vus = new Set();
  while (aVisiter.length > 0) {
    const courant = aVisiter.pop();
    if (vus.has(courant)) continue; // protection contre une boucle dans l'organigramme
    vus.add(courant);
    resultat.push(courant);
    (enfantsParParent.get(courant) || []).forEach((enfant) => aVisiter.push(enfant));
  }
  return resultat;
}

/**
 * Calcule le périmètre de l'utilisateur connecté.
 * @returns {Promise<{global: boolean, uniteIds: number[]|null, projetId: number|null}>}
 */
async function calculerPerimetre(user) {
  if (user.role === ROLES.ADMIN) return { global: true, uniteIds: null, projetId: null };
  if (user.unite_id) {
    return { global: false, uniteIds: await uniteEtSousUnites(user.unite_id), projetId: null };
  }
  if (user.projet_id) return { global: false, uniteIds: null, projetId: user.projet_id };
  return { global: true, uniteIds: null, projetId: null };
}

/** Middleware : attache `req.perimetre` à la requête (après authentification). */
async function chargerPerimetre(req, res, next) {
  try {
    req.perimetre = await calculerPerimetre(req.user);
    next();
  } catch (error) {
    next(error);
  }
}

/**
 * Unités à utiliser comme filtre de liste, combinant le périmètre imposé
 * et le filtre `?unite_id=` éventuellement demandé.
 * @returns {Promise<number[]|null>} null = pas de filtre
 */
async function unitesFiltrees(req) {
  const demandee = input.id(req.query.unite_id);
  const demandees = demandee ? await uniteEtSousUnites(demandee) : null;
  const imposees = req.perimetre.uniteIds;

  if (imposees && demandees) {
    const intersection = demandees.filter((idUnite) => imposees.includes(idUnite));
    return intersection.length > 0 ? intersection : AUCUN;
  }
  return demandees || imposees || null;
}

/** Projet à utiliser comme filtre de liste (imposé ou demandé). */
function projetFiltre(req) {
  const impose = req.perimetre.projetId;
  const demande = input.id(req.query.projet_id);
  if (impose && demande && demande !== impose) return AUCUN[0];
  return impose || demande || null;
}

/**
 * Indique si un objet rattaché à `uniteId` / `projetId` est dans le
 * périmètre de l'utilisateur.
 */
function dansPerimetre(req, { uniteId = null, projetId = null } = {}) {
  const { global, uniteIds, projetId: projetImpose } = req.perimetre;
  if (global) return true;
  if (uniteIds && uniteIds.includes(uniteId)) return true;
  return Boolean(projetImpose && projetImpose === projetId);
}

/**
 * Contrôle qu'au moins un des rattachements fournis est dans le périmètre
 * de l'utilisateur. Lève une erreur 404 sinon, afin de ne pas révéler
 * l'existence d'objets hors périmètre.
 * @param {object} req
 * @param {...{uniteId?: number, projetId?: number}} rattachements
 */
function verifierAcces(req, ...rattachements) {
  if (rattachements.some((r) => dansPerimetre(req, r))) return;
  throw AppError.notFound();
}

/**
 * Unité à enregistrer sur un nouvel objet : l'unité saisie si elle est
 * dans le périmètre, l'unité de l'utilisateur par défaut.
 */
function uniteAutorisee(req, uniteId) {
  const { uniteIds } = req.perimetre;
  if (!uniteIds) return uniteId;
  if (!uniteId) return req.user.unite_id;
  if (!uniteIds.includes(uniteId)) {
    throw AppError.forbidden("L'unité sélectionnée est en dehors de votre périmètre.");
  }
  return uniteId;
}

module.exports = {
  AUCUN,
  uniteEtSousUnites,
  calculerPerimetre,
  chargerPerimetre,
  unitesFiltrees,
  projetFiltre,
  dansPerimetre,
  verifierAcces,
  uniteAutorisee,
};
