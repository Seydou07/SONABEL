/**
 * Déclaration de l'ensemble des routes de l'API.
 *
 * Matrice des droits :
 *  - consultation               : tous les utilisateurs connectés
 *  - saisie et mouvements       : administrateur, gestionnaire, opérateur
 *  - modification               : administrateur, gestionnaire
 *  - suppression, référentiels,
 *    organigramme, utilisateurs : administrateur
 */
const express = require('express');
const rateLimit = require('express-rate-limit');
const { ROLES } = require('../config/constants');
const { authentifier, autoriser } = require('../middleware/auth');
const { televerserFichier } = require('../middleware/upload');

const auth = require('../controllers/authController');
const utilisateurs = require('../controllers/userController');
const referentiels = require('../controllers/referentielController');
const unites = require('../controllers/uniteController');
const materiels = require('../controllers/materielController');
const affectations = require('../controllers/affectationController');
const agents = require('../controllers/agentController');
const projets = require('../controllers/projetController');
const pv = require('../controllers/pvController');
const journal = require('../controllers/journalController');
const tableauDeBord = require('../controllers/tableauDeBordController');
const { DOSSIER_DOCUMENTS } = require('../services/mouvements');

const router = express.Router();

const { ADMIN, MANAGER, USER } = ROLES;
const saisie = autoriser(ADMIN, MANAGER, USER);
const modification = autoriser(ADMIN, MANAGER);
const administration = autoriser(ADMIN);

/** Limite les tentatives de connexion (protection contre la force brute). */
const limiteConnexion = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Trop de tentatives de connexion. Réessayez dans quelques minutes.' },
});

// --- Routes publiques --------------------------------------------------------
router.get('/sante', (req, res) => res.json({ statut: 'ok', date: new Date().toISOString() }));
router.post('/auth/connexion', limiteConnexion, auth.connexion);

// --- Routes authentifiées ----------------------------------------------------
router.use(authentifier);

router.get('/auth/moi', auth.moi);
router.put('/auth/mot-de-passe', auth.changerMotDePasse);

router.get('/tableau-de-bord', tableauDeBord.indicateurs);

// Matériels
router.get('/materiels', materiels.lister);
router.get('/materiels/export', materiels.exporter);
router.get('/materiels/:id', materiels.detail);
router.post('/materiels', saisie, materiels.creer);
router.put('/materiels/:id', modification, materiels.modifier);
router.post('/materiels/:id/statut', modification, materiels.changerStatut);
router.delete('/materiels/:id', administration, materiels.supprimer);

// Mouvements
const documentRemise = televerserFichier(DOSSIER_DOCUMENTS, 'document');
router.get('/affectations', affectations.lister);
router.get('/affectations/:id', affectations.detail);
router.get('/affectations/:id/documents/:documentId', affectations.document);
router.post('/affectations', saisie, documentRemise, affectations.sortie);
router.post('/affectations/:id/retour', saisie, affectations.retour);
router.post('/affectations/:id/transfert', saisie, documentRemise, affectations.transfert);
router.post('/affectations/:id/annulation', modification, affectations.annulation);
router.put('/affectations/:id', modification, affectations.modifier);

// Agents
router.get('/agents', agents.lister);
router.get('/agents/:id', agents.detail);
router.post('/agents', saisie, agents.creer);
router.put('/agents/:id', modification, agents.modifier);
router.delete('/agents/:id', administration, agents.supprimer);

// Projets
router.get('/projets', projets.lister);
router.get('/projets/:id', projets.detail);
router.post('/projets', saisie, projets.creer);
router.put('/projets/:id', modification, projets.modifier);
router.delete('/projets/:id', administration, projets.supprimer);

// PV de réception
const documentPv = televerserFichier(pv.DOSSIER, 'fichier');
router.get('/pv', pv.lister);
router.get('/pv/:id', pv.detail);
router.get('/pv/:id/fichier', pv.fichier);
router.post('/pv', saisie, documentPv, pv.creer);
router.put('/pv/:id', modification, documentPv, pv.modifier);
router.delete('/pv/:id', administration, pv.supprimer);

// Organigramme
router.get('/unites', unites.lister);
router.get('/unites/:id', unites.detail);
router.post('/unites', administration, unites.creer);
router.put('/unites/:id', administration, unites.modifier);
router.delete('/unites/:id', administration, unites.supprimer);

// Référentiels
router.get('/referentiels', referentiels.listesDeValeurs);
router.get('/referentiels/:ressource', referentiels.lister);
router.post('/referentiels/:ressource', administration, referentiels.creer);
router.put('/referentiels/:ressource/:id', administration, referentiels.modifier);
router.delete('/referentiels/:ressource/:id', administration, referentiels.supprimer);

// Journal des opérations
router.get('/journal', journal.lister);
router.get('/journal/export', journal.exporter);

// Utilisateurs
router.get('/utilisateurs', administration, utilisateurs.lister);
router.post('/utilisateurs', administration, utilisateurs.creer);
router.put('/utilisateurs/:id', administration, utilisateurs.modifier);
router.delete('/utilisateurs/:id', administration, utilisateurs.supprimer);

module.exports = router;
