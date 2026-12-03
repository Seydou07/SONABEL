/**
 * Connexion, profil de l'utilisateur connecté et changement de mot de passe.
 */
const bcrypt = require('bcryptjs');
const { User, Unite, Projet } = require('../models');
const { genererJeton } = require('../middleware/auth');
const { AppError, asyncHandler } = require('../utils/errors');
const input = require('../utils/input');

/** Longueur minimale imposée pour un mot de passe. */
const MOT_DE_PASSE_MIN = 8;

/** Empreinte factice comparée lorsqu'un identifiant est inconnu (temps de réponse constant). */
const EMPREINTE_FACTICE = bcrypt.hashSync('compte-inexistant', 10);

/** Données de profil renvoyées à l'interface (sans information sensible). */
async function profil(userId) {
  const user = await User.findByPk(userId, {
    include: [
      { model: Unite, as: 'unite', attributes: ['id', 'nom', 'sigle'] },
      { model: Projet, as: 'projet', attributes: ['id', 'nom'] },
    ],
  });
  return user ? user.get({ plain: true }) : null;
}

/** POST /api/auth/connexion */
exports.connexion = asyncHandler(async (req, res) => {
  const username = input.text(req.body.username, 50);
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  if (!username || !password) throw AppError.badRequest('Identifiant et mot de passe requis.');

  const user = await User.scope('withPassword').findOne({ where: { username } });
  const valide = await bcrypt.compare(password, user ? user.password : EMPREINTE_FACTICE);

  if (!user || !valide) throw AppError.unauthorized('Identifiant ou mot de passe incorrect.');
  if (!user.actif) throw AppError.forbidden('Ce compte est désactivé. Contactez l’administrateur.');

  await user.update({ derniere_connexion: new Date() });

  res.json({ token: genererJeton(user), user: await profil(user.id) });
});

/** GET /api/auth/moi */
exports.moi = asyncHandler(async (req, res) => {
  res.json(await profil(req.user.id));
});

/** PUT /api/auth/mot-de-passe */
exports.changerMotDePasse = asyncHandler(async (req, res) => {
  const { actuel, nouveau } = req.body;
  if (!actuel || !nouveau) throw AppError.badRequest('Mot de passe actuel et nouveau mot de passe requis.');
  if (String(nouveau).length < MOT_DE_PASSE_MIN) {
    throw AppError.badRequest(`Le nouveau mot de passe doit contenir au moins ${MOT_DE_PASSE_MIN} caractères.`);
  }

  const user = await User.scope('withPassword').findByPk(req.user.id);
  if (!(await bcrypt.compare(String(actuel), user.password))) {
    throw AppError.badRequest('Le mot de passe actuel est incorrect.');
  }

  await user.update({ password: await bcrypt.hash(String(nouveau), 12) });
  res.json({ message: 'Mot de passe modifié.' });
});

exports.MOT_DE_PASSE_MIN = MOT_DE_PASSE_MIN;
