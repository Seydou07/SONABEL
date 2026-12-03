/**
 * Gestion des comptes utilisateurs (réservée aux administrateurs).
 */
const bcrypt = require('bcryptjs');
const { Op } = require('sequelize');
const { User, Unite, Projet } = require('../models');
const { ROLES, ENTITE, ACTION } = require('../config/constants');
const { AppError, asyncHandler } = require('../utils/errors');
const { journaliser } = require('../services/journal');
const { MOT_DE_PASSE_MIN } = require('./authController');
const input = require('../utils/input');

const INCLUDES = [
  { model: Unite, as: 'unite', attributes: ['id', 'nom', 'sigle'] },
  { model: Projet, as: 'projet', attributes: ['id', 'nom'] },
];

/** Lecture et contrôle des champs d'un formulaire utilisateur. */
function lireFormulaire(body) {
  const data = {
    username: input.text(body.username, 50),
    email: input.email(body.email),
    nom: input.text(body.nom, 100),
    prenom: input.text(body.prenom, 100),
    role: input.oneOf(body.role, Object.values(ROLES)) || ROLES.USER,
    actif: input.bool(body.actif, true),
    unite_id: input.id(body.unite_id),
    projet_id: input.id(body.projet_id),
  };
  input.requireFields(data, { username: 'Identifiant', email: 'Adresse électronique valide', nom: 'Nom' });
  return data;
}

function controlerMotDePasse(password) {
  if (String(password).length < MOT_DE_PASSE_MIN) {
    throw AppError.badRequest(`Le mot de passe doit contenir au moins ${MOT_DE_PASSE_MIN} caractères.`);
  }
}

/** GET /api/utilisateurs */
exports.lister = asyncHandler(async (req, res) => {
  const where = {};
  if (req.query.q) {
    const motif = input.likePattern(req.query.q);
    where[Op.or] = [
      { username: { [Op.like]: motif } },
      { nom: { [Op.like]: motif } },
      { prenom: { [Op.like]: motif } },
      { email: { [Op.like]: motif } },
    ];
  }
  const role = input.oneOf(req.query.role, Object.values(ROLES));
  if (role) where.role = role;

  const users = await User.findAll({ where, include: INCLUDES, order: [['nom', 'ASC'], ['username', 'ASC']] });
  res.json(users);
});

/** POST /api/utilisateurs */
exports.creer = asyncHandler(async (req, res) => {
  const data = lireFormulaire(req.body);
  controlerMotDePasse(req.body.password || '');
  data.password = await bcrypt.hash(String(req.body.password), 12);

  const user = await User.create(data);
  await journaliser({
    entite: ENTITE.UTILISATEUR,
    action: ACTION.CREATION,
    commentaire: `Création du compte ${user.username} (${user.role})`,
    user: req.user,
  });
  res.status(201).json(await User.findByPk(user.id, { include: INCLUDES }));
});

/** PUT /api/utilisateurs/:id */
exports.modifier = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user) throw AppError.notFound('Utilisateur introuvable.');

  const data = lireFormulaire(req.body);

  // Un administrateur ne peut ni se désactiver ni retirer son propre rôle.
  if (user.id === req.user.id && (data.role !== ROLES.ADMIN || !data.actif)) {
    throw AppError.badRequest('Vous ne pouvez pas retirer vos propres droits d’administration.');
  }
  if (req.body.password) {
    controlerMotDePasse(req.body.password);
    data.password = await bcrypt.hash(String(req.body.password), 12);
  }

  await user.update(data);
  await journaliser({
    entite: ENTITE.UTILISATEUR,
    action: ACTION.MODIFICATION,
    commentaire: `Modification du compte ${user.username}${req.body.password ? ' (mot de passe réinitialisé)' : ''}`,
    user: req.user,
  });
  res.json(await User.findByPk(user.id, { include: INCLUDES }));
});

/** DELETE /api/utilisateurs/:id */
exports.supprimer = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.params.id);
  if (!user) throw AppError.notFound('Utilisateur introuvable.');
  if (user.id === req.user.id) throw AppError.badRequest('Vous ne pouvez pas supprimer votre propre compte.');

  await user.destroy();
  await journaliser({
    entite: ENTITE.UTILISATEUR,
    action: ACTION.SUPPRESSION,
    commentaire: `Suppression du compte ${user.username}`,
    user: req.user,
  });
  res.status(204).end();
});
