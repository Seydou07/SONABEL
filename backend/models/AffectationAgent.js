// models/AffectationAgent.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const AffectationAgent = sequelize.define('AffectationAgent', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  agent_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'agents',
      key: 'id'
    }
  },
  projet_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'projets',
      key: 'id'
    }
  },
  date_debut: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  date_fin: {
    type: DataTypes.DATEONLY,
    allowNull: true
  }
}, {
  tableName: 'affectation_agents',
  timestamps: true,
  underscored: true
});

module.exports = AffectationAgent;