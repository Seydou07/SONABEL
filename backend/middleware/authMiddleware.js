// middleware/authMiddleware.js
const jwt = require('jsonwebtoken');
const { User } = require('../models');

const JWT_SECRET = 'votre_secret_key_tres_longue_et_securisee_123456789';

// Vérifier si l'utilisateur est authentifié
exports.protect = async (req, res, next) => {
  try {
    let token;

    // Récupérer le token du header ou du query param (utile pour window.open / téléchargements)
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.query.token) {
      token = req.query.token;
    }

    if (!token) {
      return res.status(401).json({ message: 'Vous n\'êtes pas connecté' });
    }

    // Vérifier le token
    const decoded = jwt.verify(token, JWT_SECRET);

    // Récupérer l'utilisateur
    const user = await User.findByPk(decoded.id, {
      attributes: { exclude: ['password'] }
    });

    if (!user) {
      return res.status(401).json({ message: 'Utilisateur non trouvé' });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Erreur auth:', error);
    return res.status(401).json({ message: 'Token invalide ou expiré' });
  }
};

// Vérifier si l'utilisateur est admin
exports.admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Accès réservé aux administrateurs' });
  }
};

// Vérifier si l'utilisateur a l'un des rôles requis
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Accès refusé. Rôle requis: ${roles.join(' ou ')}`
      });
    }
    next();
  };
};

// Middleware de filtrage par projet
exports.filterByProject = (req, res, next) => {
  const logFile = require('path').join(__dirname, '../log.txt');
  const fs = require('fs');
  
  const log = (msg) => {
    const time = new Date().toISOString();
    fs.appendFileSync(logFile, `[${time}] [FILTER] ${msg}\n`);
    console.log(`[FILTER] ${msg}`);
  };

  // Si pas d'utilisateur (mode dev sans protect), pas de filtre
  if (!req.user) {
    log('No user in request, skipping filter');
    req.projectFilter = null;
    return next();
  }

  // Les admins peuvent choisir de filtrer par projet ou voir "TOUT" (SONABEL / ALL)
  if (req.user.role === 'admin') {
    const requestedProject = req.query.project_id || req.query.projet_id;
    log(`Admin request - Query Project: ${requestedProject}`);
    
    if (requestedProject && requestedProject !== 'ALL' && requestedProject !== 'SONABEL' && requestedProject !== 'null' && requestedProject !== 'undefined') {
      req.projectFilter = { projet_id: requestedProject };
      log(`Admin filter applied: projet_id = ${requestedProject}`);
    } else {
      req.projectFilter = null;
      log('Admin filter: ALL (no filter)');
    }
    return next();
  }

  // Si l'utilisateur a un projet affecté (manager/user), on l'ajoute aux critères de recherche
  if (req.user.projet_id) {
    req.projectFilter = { projet_id: req.user.projet_id };
    log(`User/Manager filter applied from profile: projet_id = ${req.user.projet_id}`);
  } else {
    // Si pas d'admin et pas de projet_id, c'est que c'est le super-service (SONABEL)
    // Il voit TOUT (pas de filtre)
    req.projectFilter = null;
    log('User filter: No project assigned (view all)');
  }
  next();
};

// Middleware de filtrage par unité
exports.filterByUnite = (req, res, next) => {
  if (!req.user) {
    req.uniteFilter = null;
    return next();
  }

  // Les admins peuvent filtrer par unité via query param ou voir "TOUT"
  if (req.user.role === 'admin') {
    const requestedUnite = req.query.unite_id;
    if (requestedUnite && requestedUnite !== 'ALL' && requestedUnite !== 'null' && requestedUnite !== 'undefined') {
      req.uniteFilter = { unite_id: requestedUnite };
    } else {
      req.uniteFilter = null;
    }
    return next();
  }

  // Non-admin: filtrer par leur unité
  if (req.user.unite_id) {
    req.uniteFilter = { unite_id: req.user.unite_id };
  } else {
    req.uniteFilter = null;
  }
  next();
};