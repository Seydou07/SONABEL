/**
 * Affectation (mouvement de sortie) d'un matériel vers un bénéficiaire :
 * un agent, et/ou un service, et/ou un projet, sur un lieu donné.
 *
 * Une affectation est « en_cours » tant que le matériel n'a pas été
 * retourné. Un matériel ne peut avoir qu'une seule affectation en cours.
 */
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Affectation = sequelize.define(
  'Affectation',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    materiel_id: { type: DataTypes.INTEGER, allowNull: true },
    agent_id: { type: DataTypes.INTEGER, allowNull: true },
    unite_id: { type: DataTypes.INTEGER, allowNull: true },
    projet_id: { type: DataTypes.INTEGER, allowNull: true },
    localisation_id: { type: DataTypes.INTEGER, allowNull: true },
    date_affectation: { type: DataTypes.DATEONLY, allowNull: false, defaultValue: DataTypes.NOW },
    /** Date de retour prévue (facultative). */
    date_retour: { type: DataTypes.DATEONLY, allowNull: true },
    /** Date réelle de retour. */
    date_retour_effective: { type: DataTypes.DATEONLY, allowNull: true },
    etat_sortie: { type: DataTypes.INTEGER, allowNull: true },
    etat_retour: { type: DataTypes.INTEGER, allowNull: true },
    destination_retour: { type: DataTypes.STRING(100), allowNull: true },
    commentaire: { type: DataTypes.TEXT },
    commentaire_retour: { type: DataTypes.TEXT },
    statut: {
      type: DataTypes.ENUM('en_cours', 'termine', 'annule'),
      allowNull: false,
      defaultValue: 'en_cours',
    },
    created_by: { type: DataTypes.STRING(50) },
  },
  { tableName: 'affectations', timestamps: true }
);

/** Document (PV de remise signé) joint à une affectation. */
const DocumentAffectation = sequelize.define(
  'DocumentAffectation',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    affectation_id: { type: DataTypes.INTEGER, allowNull: false },
    nom_fichier: { type: DataTypes.STRING, allowNull: false },
    chemin_fichier: { type: DataTypes.STRING, allowNull: false },
    taille_fichier: { type: DataTypes.INTEGER, allowNull: false },
    type_mime: { type: DataTypes.STRING, allowNull: false, defaultValue: 'application/pdf' },
    date_upload: { type: DataTypes.DATE, allowNull: false, defaultValue: DataTypes.NOW },
  },
  { tableName: 'pv_reception_affectations', timestamps: true }
);

module.exports = { Affectation, DocumentAffectation };
