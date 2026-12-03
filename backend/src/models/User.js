/**
 * Compte utilisateur de l'application.
 *
 * Le périmètre de données d'un utilisateur non administrateur est défini
 * par son unité (et ses sous-unités) ou, à défaut, par son projet.
 */
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define(
  'User',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    username: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    password: { type: DataTypes.STRING(255), allowNull: false },
    email: { type: DataTypes.STRING(100), allowNull: false },
    role: { type: DataTypes.ENUM('admin', 'user', 'manager'), allowNull: false, defaultValue: 'user' },
    nom: { type: DataTypes.STRING(100) },
    prenom: { type: DataTypes.STRING(100) },
    actif: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    projet_id: { type: DataTypes.INTEGER, allowNull: true },
    unite_id: { type: DataTypes.INTEGER, allowNull: true },
    derniere_connexion: { type: DataTypes.DATE, allowNull: true },
  },
  {
    tableName: 'users',
    timestamps: true,
    defaultScope: { attributes: { exclude: ['password'] } },
    scopes: { withPassword: { attributes: { include: ['password'] } } },
  }
);

module.exports = User;
