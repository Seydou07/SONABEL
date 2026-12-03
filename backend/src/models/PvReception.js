/**
 * Procès-verbal de réception d'un marché (entrée de matériel dans le parc).
 */
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PvReception = sequelize.define(
  'PvReception',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    numero_marche: { type: DataTypes.STRING(50), allowNull: false },
    objet: { type: DataTypes.TEXT, allowNull: false },
    date_reception: { type: DataTypes.DATEONLY, allowNull: false },
    lieu: { type: DataTypes.STRING(200) },
    observations: { type: DataTypes.TEXT },
    /** Nom du fichier stocké sur le serveur. */
    fichier: { type: DataTypes.STRING(255) },
    /** Nom d'origine du fichier téléversé. */
    fichier_original: { type: DataTypes.STRING(255) },
    projet_id: { type: DataTypes.INTEGER, allowNull: true },
    /** Agent ayant réceptionné (membre de la commission). */
    agent_id: { type: DataTypes.INTEGER, allowNull: true },
    unite_id: { type: DataTypes.INTEGER, allowNull: true },
  },
  { tableName: 'pv_reception', timestamps: true }
);

module.exports = PvReception;
