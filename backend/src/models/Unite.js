/**
 * Unité organisationnelle (organigramme) : direction, département, division,
 * service, cellule ou agence. La hiérarchie est portée par `parent_id`.
 */
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Unite = sequelize.define(
  'Unite',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    code: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    nom: { type: DataTypes.STRING(200), allowNull: false },
    sigle: { type: DataTypes.STRING(20) },
    description: { type: DataTypes.TEXT },
    type_unite: { type: DataTypes.STRING(50), allowNull: false, defaultValue: 'service' },
    parent_id: { type: DataTypes.INTEGER, allowNull: true },
  },
  { tableName: 'unites', timestamps: true }
);

module.exports = Unite;
