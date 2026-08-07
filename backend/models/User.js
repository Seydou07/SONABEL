// models/User.js
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  username: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  password: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  email: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  role: {
    type: DataTypes.ENUM('admin', 'user', 'manager'),
    defaultValue: 'user'
  },
  nom: {
    type: DataTypes.STRING(100)
  },
  prenom: {
    type: DataTypes.STRING(100)
  },
  actif: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  projet_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'projets',
      key: 'id'
    }
  },
  unite_id: {
    type: DataTypes.INTEGER,
    allowNull: true
  }
}, {
  tableName: 'users',
  timestamps: true,
  underscored: true
});

module.exports = User;