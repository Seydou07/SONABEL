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

// Middleware de filtrage par service
exports.filterByService = (req, res, next) => {
  // Si pas d'utilisateur (mode dev sans protect), pas de filtre
  if (!req.user) {
    req.serviceFilter = null;
    return next();
  }

  // Les admins peuvent choisir de filtrer par service ou voir "TOUT" (ALL)
  if (req.user.role === 'admin') {
    const requestedService = req.query.service;
    
    if (requestedService && requestedService !== 'ALL') {
      req.serviceFilter = { service: requestedService };
    } else {
      req.serviceFilter = null;
    }
    return next();
  }

  // Si l'utilisateur a un service (user/manager), on l'ajoute aux critères de recherche
  if (req.user.service) {
    req.serviceFilter = { service: req.user.service };
  } else {
    // Si pas d'admin et pas de service, par défaut on ne voit rien
    req.serviceFilter = { service: 'NONE' };
  }
  next();
};