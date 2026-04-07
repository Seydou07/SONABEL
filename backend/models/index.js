// models/index.js
const sequelize = require('../config/database');
const User = require('./User');
const Projet = require('./Projet');
const Fonction = require('./Fonction');
const Agent = require('./Agent');
const TypeMateriel = require('./TypeMateriel');
const Marque = require('./Marque');
const Localisation = require('./Localisation');
const EtatMateriel = require('./EtatMateriel');
const Materiel = require('./Materiel');
const PvReception = require('./PvReception');
const PvReceptionAffectation = require('./PvReceptionAffectation');
const Historique = require('./Historique');
const Affectation = require('./Affectation');

// Associations existantes
Fonction.hasMany(Agent, { foreignKey: 'fonction_id' });
Agent.belongsTo(Fonction, { foreignKey: 'fonction_id' });

// Association Agent-Projet (un seul projet)
Projet.hasMany(Agent, { foreignKey: 'projet_id', as: 'agents' }); // ← CECI PERMET À UN PROJET D'AVOIR PLUSIEURS AGENTS
Agent.belongsTo(Projet, { foreignKey: 'projet_id', as: 'projet' });

TypeMateriel.hasMany(Materiel, { foreignKey: 'type_id' });
Materiel.belongsTo(TypeMateriel, { foreignKey: 'type_id' });

Localisation.hasMany(Materiel, { foreignKey: 'localisation_id' });
Materiel.belongsTo(Localisation, { foreignKey: 'localisation_id' });

Projet.hasMany(Materiel, { foreignKey: 'id_projet', as: 'materiels' });
Materiel.belongsTo(Projet, { foreignKey: 'id_projet', as: 'projet' });

Marque.hasMany(Materiel, { foreignKey: 'marque_id' });
Materiel.belongsTo(Marque, { foreignKey: 'marque_id' });

EtatMateriel.hasMany(Materiel, { foreignKey: 'etat_id' });
Materiel.belongsTo(EtatMateriel, { foreignKey: 'etat_id' });

// Associations Check-in/Check-out
Affectation.belongsTo(EtatMateriel, { as: 'etatSortie', foreignKey: 'etat_sortie' });
Affectation.belongsTo(EtatMateriel, { as: 'etatRetour', foreignKey: 'etat_retour' });

Projet.hasMany(PvReception, { foreignKey: 'projet_id', as: 'pvs' });
PvReception.belongsTo(Projet, { foreignKey: 'projet_id', as: 'projet' });

Agent.hasMany(PvReception, { foreignKey: 'agent_id' });
PvReception.belongsTo(Agent, { foreignKey: 'agent_id' });

Materiel.hasMany(Historique, { foreignKey: 'materiel_id' });
Historique.belongsTo(Materiel, { foreignKey: 'materiel_id' });

// Associations Historique avec alias
Historique.belongsTo(Agent, { as: 'ancienAgent', foreignKey: 'ancien_agent_id' });
Historique.belongsTo(Agent, { as: 'nouvelAgent', foreignKey: 'nouvel_agent_id' });
Historique.belongsTo(Projet, { as: 'ancienProjet', foreignKey: 'ancien_projet_id' });
Historique.belongsTo(Projet, { as: 'nouvelProjet', foreignKey: 'nouvel_projet_id' });

Materiel.hasMany(Affectation, { foreignKey: 'materiel_id' });
Affectation.belongsTo(Materiel, { foreignKey: 'materiel_id' });

Agent.hasMany(Affectation, { foreignKey: 'agent_id' });
Affectation.belongsTo(Agent, { foreignKey: 'agent_id' });

// Associations pour PvReceptionAffectation
Affectation.hasMany(PvReceptionAffectation, { foreignKey: 'affectation_id', as: 'pvReception' });
PvReceptionAffectation.belongsTo(Affectation, { foreignKey: 'affectation_id' });

// Association Affectation-Projet
Projet.hasMany(Affectation, { foreignKey: 'projet_id' });
Affectation.belongsTo(Projet, { foreignKey: 'projet_id', as: 'projet' });

module.exports = {
  sequelize,
  User,
  Projet,
  Fonction,
  Agent,
  TypeMateriel,
  Marque,
  Affectation,
  Localisation,
  EtatMateriel,
  Materiel,
  PvReception,
  PvReceptionAffectation,
  Historique
};