/**
 * Erreurs applicatives et utilitaire de gestion des fonctions asynchrones.
 */

/** Erreur métier transmise telle quelle au client avec son code HTTP. */
class AppError extends Error {
  /**
   * @param {number} status  Code HTTP (400, 403, 404, 409...)
   * @param {string} message Message lisible par l'utilisateur final
   * @param {object} [details] Informations complémentaires (champs en erreur...)
   */
  constructor(status, message, details) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.details = details;
  }

  static badRequest(message, details) {
    return new AppError(400, message, details);
  }

  static unauthorized(message = 'Authentification requise.') {
    return new AppError(401, message);
  }

  static forbidden(message = "Vous n'avez pas les droits nécessaires pour cette opération.") {
    return new AppError(403, message);
  }

  static notFound(message = 'Élément introuvable.') {
    return new AppError(404, message);
  }

  static conflict(message, details) {
    return new AppError(409, message, details);
  }
}

/**
 * Enveloppe un contrôleur asynchrone afin que toute erreur soit transmise
 * au gestionnaire d'erreurs global d'Express.
 */
const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

module.exports = { AppError, asyncHandler };
