// models/Affectation.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Affectation = sequelize.define('Affectation', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  materiel_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: { model: 'materiels', key: 'id' }
  },
  agent_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: { model: 'agents', key: 'id' }
  },
  projet_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: { model: 'projets', key: 'id' }
  },
  date_affectation: {
    type: DataTypes.DATEONLY,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  date_retour: {
    type: DataTypes.DATEONLY,
    allowNull: true,
    comment: 'Date de retour prévue'
  },
  date_retour_effective: {
    type: DataTypes.DATEONLY,
    allowNull: true,
    comment: 'Date réelle de retour (check-in validé)'
  },
  etat_sortie: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: { model: 'etat_materiel', key: 'id' },
    comment: 'État physique du matériel au check-out'
  },
  etat_retour: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: { model: 'etat_materiel', key: 'id' },
    comment: 'État physique du matériel au check-in'
  },
  destination_retour: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: 'Destination après retour: Magasin, autre projet...'
  },
  commentaire_retour: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Commentaire au moment du check-in'
  },
  statut: {
    type: DataTypes.ENUM('en_cours', 'termine', 'annule'),
    defaultValue: 'en_cours'
  },
  commentaire: {
    type: DataTypes.TEXT
  },
  pv_reception: {
    type: DataTypes.STRING,
    allowNull: true
  },
  created_by: {
    type: DataTypes.STRING(50)
  },
  unite_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  }
}, {
  tableName: 'affectations',
  timestamps: true,
  underscored: true
});

module.exports = Affectation;