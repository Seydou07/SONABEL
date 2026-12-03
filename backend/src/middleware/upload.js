/**
 * Téléversement de documents (PV de réception, PV de remise).
 *
 * Les fichiers sont renommés avec un identifiant aléatoire et stockés hors
 * du dossier public : ils ne sont accessibles qu'au travers des routes
 * authentifiées de l'API.
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const env = require('../config/env');
const { AppError } = require('../utils/errors');

/** Formats acceptés : extension -> types MIME admis. */
const FORMATS = {
  '.pdf': ['application/pdf'],
  '.jpg': ['image/jpeg'],
  '.jpeg': ['image/jpeg'],
  '.png': ['image/png'],
  '.doc': ['application/msword'],
  '.docx': ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
};

/** Types MIME servis lors de la consultation d'un document. */
const TYPES_MIME = Object.fromEntries(Object.entries(FORMATS).map(([ext, types]) => [ext, types[0]]));

/** Chemin absolu d'un sous-dossier de stockage (créé si nécessaire). */
function dossierStockage(sousDossier) {
  const dossier = path.join(env.upload.dir, sousDossier);
  fs.mkdirSync(dossier, { recursive: true });
  return dossier;
}

/**
 * Crée un middleware multer acceptant un fichier unique.
 * @param {string} sousDossier Sous-dossier de stockage (ex : "pv")
 * @param {string} champ       Nom du champ de formulaire
 */
function televerserFichier(sousDossier, champ) {
  const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, dossierStockage(sousDossier)),
    filename: (req, file, cb) => {
      const extension = path.extname(file.originalname).toLowerCase();
      cb(null, `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${extension}`);
    },
  });

  const fileFilter = (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const admis = FORMATS[extension];
    if (admis && admis.includes(file.mimetype)) return cb(null, true);
    return cb(AppError.badRequest('Format de fichier non autorisé. Formats acceptés : PDF, JPG, PNG, DOC, DOCX.'));
  };

  return multer({ storage, fileFilter, limits: { fileSize: env.upload.maxBytes, files: 1 } }).single(champ);
}

/** Supprime un fichier stocké, sans erreur s'il n'existe plus. */
function supprimerFichier(sousDossier, nomFichier) {
  if (!nomFichier) return;
  const chemin = path.join(env.upload.dir, sousDossier, path.basename(nomFichier));
  fs.promises.unlink(chemin).catch(() => {});
}

/**
 * Envoie un fichier stocké au client.
 * @param {object} res
 * @param {string} sousDossier
 * @param {string} nomFichier     Nom sur le disque
 * @param {string} nomAffiche     Nom proposé au téléchargement
 * @param {boolean} enLigne       true : affichage dans le navigateur
 */
function envoyerFichier(res, sousDossier, nomFichier, nomAffiche, enLigne = false) {
  const chemin = path.join(env.upload.dir, sousDossier, path.basename(nomFichier || ''));
  if (!nomFichier || !fs.existsSync(chemin)) throw AppError.notFound('Document introuvable sur le serveur.');

  const extension = path.extname(chemin).toLowerCase();
  const nom = (nomAffiche || path.basename(chemin)).replace(/["\r\n]/g, '');
  res.setHeader('Content-Type', TYPES_MIME[extension] || 'application/octet-stream');
  res.setHeader(
    'Content-Disposition',
    `${enLigne ? 'inline' : 'attachment'}; filename*=UTF-8''${encodeURIComponent(nom)}`
  );
  res.setHeader('X-Content-Type-Options', 'nosniff');
  fs.createReadStream(chemin).pipe(res);
}

module.exports = { televerserFichier, supprimerFichier, envoyerFichier };
