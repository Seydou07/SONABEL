// models/PvReceptionAffectation.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const PvReceptionAffectation = sequelize.define('PvReceptionAffectation', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  affectation_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'affectations',
      key: 'id'
    }
  },
  nom_fichier: {
    type: DataTypes.STRING,
    allowNull: false
  },
  chemin_fichier: {
    type: DataTypes.STRING,
    allowNull: false
  },
  taille_fichier: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  type_mime: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'application/pdf'
  },
  date_upload: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'pv_reception_affectations',
  timestamps: true,
  underscored: true
});

module.exports = PvReceptionAffectation;
