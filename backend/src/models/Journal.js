/**
 * Journal des opérations (piste d'audit).
 *
 * Chaque création, modification, suppression et chaque mouvement de
 * matériel y est enregistré. Les entrées ne sont jamais modifiées.
 */
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Journal = sequelize.define(
  'Journal',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    date_mouvement: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
    /** Entité concernée (materiel, agent, projet...). */
    entite: { type: DataTypes.STRING(30), allowNull: true },
    /** Action réalisée (creation, affectation, retour...). */
    action: { type: DataTypes.STRING(30), allowNull: true },
    /** Libellé lisible de l'action (conservé pour compatibilité). */
    type_mouvement: { type: DataTypes.STRING(100), allowNull: false },
    materiel_id: { type: DataTypes.INTEGER, allowNull: true },
    ancien_agent_id: { type: DataTypes.INTEGER },
    nouvel_agent_id: { type: DataTypes.INTEGER },
    ancien_projet_id: { type: DataTypes.INTEGER },
    nouveau_projet_id: { type: DataTypes.INTEGER, field: 'nouvel_projet_id' },
    unite_id: { type: DataTypes.INTEGER, allowNull: true },
    commentaire: { type: DataTypes.TEXT },
    /** Détail des champs modifiés, stocké en JSON. */
    details: {
      type: DataTypes.TEXT,
      get() {
        const raw = this.getDataValue('details');
        if (!raw) return null;
        try {
          return JSON.parse(raw);
        } catch {
          return raw;
        }
      },
      set(value) {
        this.setDataValue('details', value ? JSON.stringify(value) : null);
      },
    },
    /** Identifiant de l'utilisateur auteur de l'opération. */
    created_by: { type: DataTypes.STRING(50) },
  },
  { tableName: 'historique_mouvements', timestamps: false }
);

module.exports = Journal;
