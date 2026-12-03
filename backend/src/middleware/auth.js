/**
 * Authentification par jeton (JWT) et contrôle des rôles.
 */
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { User } = require('../models');
const { AppError } = require('../utils/errors');
const { chargerPerimetre } = require('../services/perimetre');

/** Génère le jeton de session d'un utilisateur. */
function genererJeton(user) {
  return jwt.sign({ sub: user.id, role: user.role }, env.jwt.secret, {
    expiresIn: env.jwt.expiresIn,
  });
}

/**
 * Vérifie le jeton présent dans l'en-tête `Authorization: Bearer <jeton>`,
 * charge l'utilisateur (qui doit être actif) puis son périmètre de données.
 */
async function authentifier(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');
    if (scheme !== 'Bearer' || !token) throw AppError.unauthorized();

    let payload;
    try {
      payload = jwt.verify(token, env.jwt.secret);
    } catch {
      throw AppError.unauthorized('Votre session a expiré. Veuillez vous reconnecter.');
    }

    const user = await User.findByPk(payload.sub);
    if (!user || !user.actif) throw AppError.unauthorized('Compte introuvable ou désactivé.');

    req.user = user;
    chargerPerimetre(req, res, next);
  } catch (error) {
    next(error);
  }
}

/**
 * Restreint l'accès à une route aux rôles indiqués.
 * @example router.delete('/:id', autoriser('admin'), controleur.supprimer)
 */
const autoriser =
  (...roles) =>
  (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) return next(AppError.forbidden());
    return next();
  };

module.exports = { genererJeton, authentifier, autoriser };
