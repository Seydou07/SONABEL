/**
 * Gestion centralisée des erreurs.
 *
 * Les erreurs métier (AppError) et les erreurs de validation de la base
 * sont converties en messages compréhensibles. Les erreurs inattendues
 * sont journalisées côté serveur ; leur détail n'est jamais transmis au
 * client en production.
 */
const fs = require('fs');
const multer = require('multer');
const env = require('../config/env');
const { AppError } = require('../utils/errors');

/** Libellés des champs uniques, pour des messages de doublon explicites. */
const CHAMPS_UNIQUES = {
  numero_serie: 'Ce numéro de série est déjà enregistré.',
  code_inventaire: "Ce numéro d'inventaire est déjà utilisé.",
  matricule: 'Ce matricule est déjà attribué à un autre agent.',
  username: "Cet identifiant de connexion est déjà utilisé.",
  code: 'Ce code est déjà utilisé.',
  nom: 'Ce nom existe déjà.',
  libelle: 'Ce libellé existe déjà.',
};

/**
 * Identifie le champ en doublon d'une erreur d'unicité.
 * Sequelize ne sait pas toujours le déterminer (messages MySQL localisés,
 * ex. « Duplicata du champ ... pour la clef 'materiels.numero_serie' ») :
 * on recherche alors le nom de champ dans le nom de l'index cité.
 */
function champEnDoublon(error) {
  const depuisSequelize = error.errors && error.errors[0] && error.errors[0].path;
  if (depuisSequelize && CHAMPS_UNIQUES[depuisSequelize]) return depuisSequelize;

  const message = (error.parent && error.parent.sqlMessage) || '';
  const citations = message.match(/'([^']+)'/g) || [];
  const index = citations.length > 0 ? citations[citations.length - 1].replace(/'/g, '') : '';
  // Les noms les plus longs d'abord : « code_inventaire » avant « code ».
  return Object.keys(CHAMPS_UNIQUES)
    .sort((a, b) => b.length - a.length)
    .find((champ) => index.includes(champ)) || null;
}

/** Convertit une erreur quelconque en AppError lorsque c'est possible. */
function normaliser(error) {
  if (error instanceof AppError) return error;

  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return AppError.badRequest(`Le fichier dépasse la taille maximale de ${env.upload.maxBytes / 1024 / 1024} Mo.`);
    }
    return AppError.badRequest('Le fichier transmis est invalide.');
  }

  switch (error.name) {
    case 'SequelizeUniqueConstraintError': {
      const champ = champEnDoublon(error);
      return AppError.conflict(CHAMPS_UNIQUES[champ] || 'Cette valeur existe déjà.', champ ? { field: champ } : undefined);
    }
    case 'SequelizeValidationError':
      return AppError.badRequest('Les données saisies sont invalides.', {
        fields: error.errors.map((e) => e.path),
      });
    case 'SequelizeForeignKeyConstraintError':
      return AppError.conflict('Opération impossible : cet élément est lié à d’autres données.');
    case 'SequelizeConnectionError':
    case 'SequelizeConnectionRefusedError':
      return new AppError(503, 'La base de données est momentanément indisponible.');
    default:
      break;
  }

  if (error.type === 'entity.parse.failed') return AppError.badRequest('Requête mal formée.');
  return null;
}

// Express reconnaît un gestionnaire d'erreurs à ses quatre paramètres : `next` doit rester déclaré.
function errorHandler(error, req, res, next) {
  // Un document téléversé avec une requête en échec ne doit pas rester sur le disque.
  if (req.file && req.file.path) fs.promises.unlink(req.file.path).catch(() => {});

  const appError = normaliser(error);

  if (!appError) {
    console.error(`[erreur] ${req.method} ${req.originalUrl}`, error);
    return res.status(500).json({
      message: 'Une erreur interne est survenue. Veuillez réessayer ou contacter l’administrateur.',
      ...(env.isProduction ? {} : { debug: error.message }),
    });
  }

  if (appError.status >= 500) console.error(`[erreur] ${req.method} ${req.originalUrl}`, error);
  return res.status(appError.status).json({
    message: appError.message,
    ...(appError.details ? { details: appError.details } : {}),
  });
}

/** Réponse pour les routes d'API inexistantes. */
function routeIntrouvable(req, res) {
  res.status(404).json({ message: 'Ressource introuvable.' });
}

module.exports = { errorHandler, routeIntrouvable };
