/**
 * Lecture et normalisation des données saisies.
 *
 * Chaque fonction accepte une valeur brute (provenant de req.body ou
 * req.query) et retourne une valeur propre ou `null` si elle est vide.
 * Les champs obligatoires sont contrôlés par `requireFields`.
 */
const { AppError } = require('./errors');

const isEmpty = (value) =>
  value === undefined || value === null || (typeof value === 'string' && value.trim() === '');

/** Texte nettoyé, tronqué à `max` caractères. */
const text = (value, max = 255) => {
  if (isEmpty(value)) return null;
  return String(value).trim().slice(0, max);
};

/** Entier strictement positif (identifiant) ou null. */
const id = (value) => {
  if (isEmpty(value)) return null;
  const parsed = Number.parseInt(value, 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
};

/** Liste d'identifiants (tableau ou chaîne séparée par des virgules). */
const ids = (value) => {
  if (isEmpty(value)) return [];
  const list = Array.isArray(value) ? value : String(value).split(',');
  return [...new Set(list.map(id).filter(Boolean))];
};

/** Montant décimal positif ou null. */
const amount = (value) => {
  if (isEmpty(value)) return null;
  const parsed = Number(String(value).replace(/\s/g, '').replace(',', '.'));
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
};

/** Date au format AAAA-MM-JJ ou null. */
const date = (value) => {
  if (isEmpty(value)) return null;
  const str = String(value).slice(0, 10);
  return /^\d{4}-\d{2}-\d{2}$/.test(str) && !Number.isNaN(Date.parse(str)) ? str : null;
};

/** Booléen tolérant (true, "true", "1", 1). */
const bool = (value, fallback = null) => {
  if (isEmpty(value)) return fallback;
  return value === true || value === 'true' || value === '1' || value === 1;
};

/** Valeur appartenant à une liste autorisée, sinon null. */
const oneOf = (value, allowed) => (allowed.includes(value) ? value : null);

/** Adresse électronique simple ou null. */
const email = (value) => {
  const str = text(value, 100);
  return str && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str) ? str.toLowerCase() : null;
};

/** Date du jour au format AAAA-MM-JJ. */
const today = () => new Date().toISOString().slice(0, 10);

/**
 * Vérifie la présence des champs obligatoires.
 * @param {object} data   Données déjà normalisées
 * @param {object} labels Correspondance champ -> libellé affiché
 */
const requireFields = (data, labels) => {
  const missing = Object.keys(labels).filter((key) => isEmpty(data[key]));
  if (missing.length > 0) {
    const names = missing.map((key) => labels[key]).join(', ');
    throw AppError.badRequest(`Champs obligatoires manquants : ${names}.`, { fields: missing });
  }
};

/**
 * Paramètres de pagination et de tri lus depuis la requête.
 * @param {object} query        req.query
 * @param {string[]} sortable   Colonnes triables autorisées
 * @param {string} defaultSort  Colonne de tri par défaut
 * @param {'ASC'|'DESC'} defaultDirection Sens de tri par défaut
 */
const pagination = (query, sortable = [], defaultSort = 'created_at', defaultDirection = 'DESC') => {
  const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
  const limit = Math.min(200, Math.max(1, Number.parseInt(query.limit, 10) || 25));
  const sort = sortable.includes(query.sort) ? query.sort : defaultSort;
  const order = String(query.order || '').toUpperCase();
  const direction = order === 'ASC' || order === 'DESC' ? order : defaultDirection;
  return { page, limit, offset: (page - 1) * limit, sort, direction };
};

/** Forme standard d'une réponse paginée. */
const paginated = ({ rows, count }, { page, limit }) => ({
  data: rows,
  total: count,
  page,
  limit,
  pages: Math.max(1, Math.ceil(count / limit)),
});

/** Échappe les caractères spéciaux d'un motif LIKE. */
const likePattern = (value) => `%${String(value).trim().replace(/[\\%_]/g, '\\$&')}%`;

module.exports = {
  isEmpty,
  text,
  id,
  ids,
  amount,
  date,
  bool,
  oneOf,
  email,
  today,
  requireFields,
  pagination,
  paginated,
  likePattern,
};
