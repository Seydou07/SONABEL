/**
 * Chargement et validation centralisés de la configuration.
 *
 * Toutes les variables d'environnement sont lues ici et uniquement ici :
 * le reste du code importe l'objet `env` exporté par ce module.
 */
const path = require('path');
const crypto = require('crypto');

require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

const BACKEND_ROOT = path.resolve(__dirname, '../..');

const nodeEnv = process.env.NODE_ENV || 'development';
const isProduction = nodeEnv === 'production';

/** Convertit une liste séparée par des virgules en tableau nettoyé. */
const toList = (value) =>
  (value || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

/**
 * Secret JWT : obligatoire en production. En développement, un secret
 * aléatoire est généré à chaque démarrage (les sessions expirent alors au
 * redémarrage du serveur, ce qui est acceptable en local).
 */
function resolveJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (secret && secret.length >= 32) return secret;

  if (isProduction) {
    throw new Error(
      'JWT_SECRET est absent ou trop court (32 caractères minimum). ' +
        'Renseignez-le dans le fichier .env avant de démarrer en production.'
    );
  }

  console.warn('[config] JWT_SECRET non défini : secret temporaire généré pour le développement.');
  return crypto.randomBytes(48).toString('hex');
}

const uploadDir = process.env.UPLOAD_DIR || 'uploads';

const env = {
  nodeEnv,
  isProduction,
  port: Number(process.env.PORT) || 3000,
  trustProxy: process.env.TRUST_PROXY === '1',

  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    name: process.env.DB_NAME || 'gestion_materiel',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
  },

  jwt: {
    secret: resolveJwtSecret(),
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
  },

  corsOrigins: toList(process.env.CORS_ORIGINS),

  upload: {
    dir: path.isAbsolute(uploadDir) ? uploadDir : path.join(BACKEND_ROOT, uploadDir),
    maxBytes: (Number(process.env.UPLOAD_MAX_MB) || 10) * 1024 * 1024,
  },

  /** Dossier de l'interface compilée, servie par l'API en production. */
  frontendDist: path.resolve(BACKEND_ROOT, '../frontend/dist'),
};

module.exports = env;
