/**
 * Matériel inventorié.
 *
 * La position courante d'un matériel (détenteur, service, projet, lieu)
 * est portée par son affectation en cours ; lorsqu'il n'est pas affecté,
 * il se trouve dans la localisation (magasin) indiquée ici.
 */
const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const { STATUT_MATERIEL } = require('../config/constants');

const Materiel = sequelize.define(
  'Materiel',
  {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    /** Numéro d'inventaire interne (étiquette collée sur le matériel). */
    code_inventaire: { type: DataTypes.STRING(50), allowNull: true, unique: true },
    libelle: { type: DataTypes.STRING(100), allowNull: false },
    modele: { type: DataTypes.STRING(100) },
    numero_serie: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    statut: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: STATUT_MATERIEL.EN_STOCK,
      validate: { isIn: [Object.values(STATUT_MATERIEL)] },
    },
    date_acquisition: { type: DataTypes.DATEONLY },
    date_fin_garantie: { type: DataTypes.DATEONLY },
    valeur: { type: DataTypes.DECIMAL(15, 2) },
    fournisseur: { type: DataTypes.STRING(150) },
    description: { type: DataTypes.TEXT },
    type_id: { type: DataTypes.INTEGER },
    marque_id: { type: DataTypes.INTEGER },
    etat_id: { type: DataTypes.INTEGER },
    /** Lieu de stockage lorsque le matériel n'est pas affecté. */
    localisation_id: { type: DataTypes.INTEGER },
    /** Unité propriétaire (gestionnaire du matériel). */
    unite_id: { type: DataTypes.INTEGER, allowNull: true },
    /** Projet ayant financé / acquis le matériel. */
    projet_id: { type: DataTypes.INTEGER, field: 'id_projet' },
    /** PV de réception par lequel le matériel est entré dans le parc. */
    pv_reception_id: { type: DataTypes.INTEGER, allowNull: true },
  },
  { tableName: 'materiels', timestamps: true }
);

module.exports = Materiel;
