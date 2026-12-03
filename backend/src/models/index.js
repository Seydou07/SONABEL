/**
 * Point d'entrée des modèles : chargement et déclaration des associations.
 *
 * Les alias définis ici sont ceux utilisés dans les réponses de l'API
 * (ex. `materiel.type.nom`, `affectation.agent.matricule`).
 */
const sequelize = require('../config/database');
const Unite = require('./Unite');
const { Fonction, TypeMateriel, Marque, EtatMateriel, Localisation } = require('./Referentiels');
const Agent = require('./Agent');
const { Projet, MembreProjet } = require('./Projet');
const Materiel = require('./Materiel');
const { Affectation, DocumentAffectation } = require('./Affectation');
const PvReception = require('./PvReception');
const Journal = require('./Journal');
const User = require('./User');

/** Les entrées du journal doivent survivre à la suppression des objets qu'elles citent. */
const noConstraint = { constraints: false };

// --- Organigramme ----------------------------------------------------------
Unite.belongsTo(Unite, { as: 'parent', foreignKey: 'parent_id' });
Unite.hasMany(Unite, { as: 'enfants', foreignKey: 'parent_id' });

Localisation.belongsTo(Unite, { as: 'unite', foreignKey: 'unite_id' });

// --- Agents ----------------------------------------------------------------
Agent.belongsTo(Fonction, { as: 'fonction', foreignKey: 'fonction_id' });
Agent.belongsTo(Unite, { as: 'unite', foreignKey: 'unite_id' });
Agent.belongsTo(Projet, { as: 'projetPrincipal', foreignKey: 'projet_id' });
Unite.hasMany(Agent, { as: 'agents', foreignKey: 'unite_id' });

// --- Projets ---------------------------------------------------------------
Projet.belongsTo(Unite, { as: 'unite', foreignKey: 'unite_id' });
Projet.belongsTo(Agent, { as: 'responsable', foreignKey: 'responsable_id', ...noConstraint });
Projet.belongsToMany(Agent, {
  as: 'membres',
  through: MembreProjet,
  foreignKey: 'projet_id',
  otherKey: 'agent_id',
});
Agent.belongsToMany(Projet, {
  as: 'projets',
  through: MembreProjet,
  foreignKey: 'agent_id',
  otherKey: 'projet_id',
});

// --- Matériel --------------------------------------------------------------
Materiel.belongsTo(TypeMateriel, { as: 'type', foreignKey: 'type_id' });
Materiel.belongsTo(Marque, { as: 'marque', foreignKey: 'marque_id' });
Materiel.belongsTo(EtatMateriel, { as: 'etat', foreignKey: 'etat_id' });
Materiel.belongsTo(Localisation, { as: 'localisation', foreignKey: 'localisation_id' });
Materiel.belongsTo(Unite, { as: 'unite', foreignKey: 'unite_id' });
Materiel.belongsTo(Projet, { as: 'projet', foreignKey: 'projet_id' });
Materiel.belongsTo(PvReception, { as: 'pv', foreignKey: 'pv_reception_id' });
PvReception.hasMany(Materiel, { as: 'materiels', foreignKey: 'pv_reception_id' });

// --- Affectations ----------------------------------------------------------
Materiel.hasMany(Affectation, { as: 'affectations', foreignKey: 'materiel_id' });
Materiel.hasOne(Affectation, {
  as: 'affectationEnCours',
  foreignKey: 'materiel_id',
  scope: { statut: 'en_cours' },
  ...noConstraint,
});
Affectation.belongsTo(Materiel, { as: 'materiel', foreignKey: 'materiel_id' });
Affectation.belongsTo(Agent, { as: 'agent', foreignKey: 'agent_id' });
Affectation.belongsTo(Unite, { as: 'unite', foreignKey: 'unite_id' });
Affectation.belongsTo(Projet, { as: 'projet', foreignKey: 'projet_id' });
Affectation.belongsTo(Localisation, { as: 'localisation', foreignKey: 'localisation_id' });
Affectation.belongsTo(EtatMateriel, { as: 'etatSortie', foreignKey: 'etat_sortie' });
Affectation.belongsTo(EtatMateriel, { as: 'etatRetour', foreignKey: 'etat_retour' });
Affectation.hasMany(DocumentAffectation, { as: 'documents', foreignKey: 'affectation_id' });
DocumentAffectation.belongsTo(Affectation, { as: 'affectation', foreignKey: 'affectation_id' });
Agent.hasMany(Affectation, { as: 'affectations', foreignKey: 'agent_id' });
Projet.hasMany(Affectation, { as: 'affectations', foreignKey: 'projet_id' });

// --- PV de réception -------------------------------------------------------
PvReception.belongsTo(Projet, { as: 'projet', foreignKey: 'projet_id' });
PvReception.belongsTo(Agent, { as: 'agent', foreignKey: 'agent_id' });
PvReception.belongsTo(Unite, { as: 'unite', foreignKey: 'unite_id' });

// --- Journal ---------------------------------------------------------------
Journal.belongsTo(Materiel, { as: 'materiel', foreignKey: 'materiel_id', ...noConstraint });
Journal.belongsTo(Agent, { as: 'ancienAgent', foreignKey: 'ancien_agent_id', ...noConstraint });
Journal.belongsTo(Agent, { as: 'nouvelAgent', foreignKey: 'nouvel_agent_id', ...noConstraint });
Journal.belongsTo(Projet, { as: 'ancienProjet', foreignKey: 'ancien_projet_id', ...noConstraint });
Journal.belongsTo(Projet, { as: 'nouveauProjet', foreignKey: 'nouveau_projet_id', ...noConstraint });
Journal.belongsTo(Unite, { as: 'unite', foreignKey: 'unite_id', ...noConstraint });

// --- Utilisateurs ----------------------------------------------------------
User.belongsTo(Unite, { as: 'unite', foreignKey: 'unite_id' });
User.belongsTo(Projet, { as: 'projet', foreignKey: 'projet_id' });

module.exports = {
  sequelize,
  Unite,
  Fonction,
  TypeMateriel,
  Marque,
  EtatMateriel,
  Localisation,
  Agent,
  Projet,
  MembreProjet,
  Materiel,
  Affectation,
  DocumentAffectation,
  PvReception,
  Journal,
  User,
};
