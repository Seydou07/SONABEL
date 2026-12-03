/**
 * Projet de la SONABEL. Un projet regroupe des agents (membres) et peut
 * se voir affecter du matériel.
 */
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Projet = sequelize.define(
  'Projet',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    nom: { type: DataTypes.STRING(100), allowNull: false },
    description: { type: DataTypes.TEXT },
    date_debut: { type: DataTypes.DATEONLY, allowNull: false },
    date_fin: { type: DataTypes.DATEONLY, allowNull: false },
    statut: {
      type: DataTypes.ENUM('en_cours', 'termine', 'suspendu', 'annule'),
      allowNull: false,
      defaultValue: 'en_cours',
    },
    budget: { type: DataTypes.DECIMAL(15, 2) },
    /** Unité porteuse du projet. */
    unite_id: { type: DataTypes.INTEGER, allowNull: true },
    /** Agent responsable (chef de projet). */
    responsable_id: { type: DataTypes.INTEGER, allowNull: true },
  },
  { tableName: 'projets', timestamps: true }
);

/** Table de liaison agents <-> projets (membres d'un projet). */
const MembreProjet = sequelize.define(
  'MembreProjet',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    agent_id: { type: DataTypes.INTEGER, allowNull: false },
    projet_id: { type: DataTypes.INTEGER, allowNull: false },
    date_debut: { type: DataTypes.DATEONLY },
    date_fin: { type: DataTypes.DATEONLY },
  },
  { tableName: 'affectation_agents', timestamps: true }
);

module.exports = { Projet, MembreProjet };
