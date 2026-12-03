/**
 * Référentiels simples : fonctions, types de matériel, marques, états
 * physiques et localisations (magasins, bureaux, sites).
 */
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const pk = { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true };

/** Fonction (poste) occupée par un agent. */
const Fonction = sequelize.define(
  'Fonction',
  {
    id: pk,
    nom: { type: DataTypes.STRING(100), allowNull: false },
    description: { type: DataTypes.TEXT },
  },
  { tableName: 'fonction', timestamps: true }
);

/** Catégorie de matériel (ordinateur portable, transformateur, etc.). */
const TypeMateriel = sequelize.define(
  'TypeMateriel',
  {
    id: pk,
    nom: { type: DataTypes.STRING(100), allowNull: false },
  },
  { tableName: 'types_materiel', timestamps: true }
);

/** Fabricant. */
const Marque = sequelize.define(
  'Marque',
  {
    id: pk,
    nom: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    type: { type: DataTypes.STRING(100), comment: 'Domaine : informatique, électrique, réseau...' },
    description: { type: DataTypes.TEXT },
  },
  { tableName: 'marques', timestamps: true }
);

/** État physique constaté (neuf, bon état, usagé, défectueux...). */
const EtatMateriel = sequelize.define(
  'EtatMateriel',
  {
    id: pk,
    libelle: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    couleur: { type: DataTypes.STRING(20) },
    description: { type: DataTypes.TEXT },
  },
  { tableName: 'etat_materiel', timestamps: true }
);

/** Lieu physique : magasin de stockage, bureau ou site d'exploitation. */
const Localisation = sequelize.define(
  'Localisation',
  {
    id: pk,
    nom: { type: DataTypes.STRING(100), allowNull: false },
    type_localisation: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'magasin' },
    adresse: { type: DataTypes.STRING(200) },
    ville: { type: DataTypes.STRING(100) },
    pays: { type: DataTypes.STRING(100) },
    service: { type: DataTypes.STRING(100) },
    description: { type: DataTypes.TEXT },
    unite_id: { type: DataTypes.INTEGER, allowNull: true },
  },
  { tableName: 'localisations', timestamps: true }
);

module.exports = { Fonction, TypeMateriel, Marque, EtatMateriel, Localisation };
