/**
 * Mise à jour du schéma de la base de données.
 *
 * Usage : npm run db:migrate
 *
 * Le script est idempotent : il peut être exécuté à chaque déploiement.
 *  1. crée les tables manquantes (installation neuve) ;
 *  2. ajoute les colonnes introduites par les nouvelles versions, sans
 *     jamais supprimer ni modifier de données existantes ;
 *  3. complète les données des nouvelles colonnes (statut des matériels,
 *     numéros d'inventaire, classement du journal) ;
 *  4. initialise les référentiels indispensables s'ils sont vides.
 */
const { DataTypes } = require('sequelize');
const { sequelize, EtatMateriel, User } = require('../src/models');

const qi = sequelize.getQueryInterface();

/** Colonnes attendues : [table, colonne, définition]. */
const COLONNES = [
  ['materiels', 'code_inventaire', { type: DataTypes.STRING(50), allowNull: true }],
  ['materiels', 'modele', { type: DataTypes.STRING(100), allowNull: true }],
  ['materiels', 'statut', { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'en_stock' }],
  ['materiels', 'date_fin_garantie', { type: DataTypes.DATEONLY, allowNull: true }],
  ['materiels', 'fournisseur', { type: DataTypes.STRING(150), allowNull: true }],
  ['materiels', 'pv_reception_id', { type: DataTypes.INTEGER, allowNull: true }],
  ['materiels', 'unite_id', { type: DataTypes.INTEGER, allowNull: true }],
  ['materiels', 'description', { type: DataTypes.TEXT, allowNull: true }],
  ['affectations', 'localisation_id', { type: DataTypes.INTEGER, allowNull: true }],
  ['affectations', 'unite_id', { type: DataTypes.INTEGER, allowNull: true }],
  ['affectations', 'date_retour_effective', { type: DataTypes.DATEONLY, allowNull: true }],
  ['affectations', 'etat_sortie', { type: DataTypes.INTEGER, allowNull: true }],
  ['affectations', 'etat_retour', { type: DataTypes.INTEGER, allowNull: true }],
  ['affectations', 'destination_retour', { type: DataTypes.STRING(100), allowNull: true }],
  ['affectations', 'commentaire_retour', { type: DataTypes.TEXT, allowNull: true }],
  ['agents', 'actif', { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }],
  ['agents', 'unite_id', { type: DataTypes.INTEGER, allowNull: true }],
  ['agents', 'projet_id', { type: DataTypes.INTEGER, allowNull: true }],
  ['projets', 'responsable_id', { type: DataTypes.INTEGER, allowNull: true }],
  ['projets', 'unite_id', { type: DataTypes.INTEGER, allowNull: true }],
  ['localisations', 'type_localisation', { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'magasin' }],
  ['localisations', 'service', { type: DataTypes.STRING(100), allowNull: true }],
  ['localisations', 'unite_id', { type: DataTypes.INTEGER, allowNull: true }],
  ['users', 'derniere_connexion', { type: DataTypes.DATE, allowNull: true }],
  ['users', 'unite_id', { type: DataTypes.INTEGER, allowNull: true }],
  ['users', 'projet_id', { type: DataTypes.INTEGER, allowNull: true }],
  ['pv_reception', 'unite_id', { type: DataTypes.INTEGER, allowNull: true }],
  ['pv_reception', 'fichier_original', { type: DataTypes.STRING(255), allowNull: true }],
  ['historique_mouvements', 'entite', { type: DataTypes.STRING(30), allowNull: true }],
  ['historique_mouvements', 'action', { type: DataTypes.STRING(30), allowNull: true }],
  ['historique_mouvements', 'unite_id', { type: DataTypes.INTEGER, allowNull: true }],
  ['historique_mouvements', 'details', { type: DataTypes.TEXT, allowNull: true }],
];

/** États physiques créés lors d'une installation neuve. */
const ETATS_PAR_DEFAUT = [
  { libelle: 'Neuf', couleur: '#1B7A33', description: 'Jamais utilisé' },
  { libelle: 'Bon état', couleur: '#45A863', description: 'Fonctionnel, sans défaut' },
  { libelle: 'Usagé', couleur: '#B58B00', description: 'Fonctionnel, signes d’usure' },
  { libelle: 'Défectueux', couleur: '#C2410C', description: 'Panne ou dysfonctionnement' },
  { libelle: "Hors d'usage", couleur: '#6B7280', description: 'Irréparable' },
];

const log = (message) => console.log(`[migration] ${message}`);

/** Ajoute les colonnes manquantes et retourne la liste des colonnes ajoutées. */
async function ajouterColonnes() {
  const ajoutees = new Set();
  const structures = {};

  for (const [table, colonne, definition] of COLONNES) {
    if (!structures[table]) structures[table] = await qi.describeTable(table);
    if (!structures[table][colonne]) {
      await qi.addColumn(table, colonne, definition);
      structures[table][colonne] = definition;
      ajoutees.add(`${table}.${colonne}`);
      log(`Colonne ajoutée : ${table}.${colonne}`);
    }
  }
  return ajoutees;
}

/** Positionne le statut des matériels existants d'après leurs affectations et leur état. */
async function initialiserStatuts() {
  await sequelize.query(`
    UPDATE materiels m
    LEFT JOIN etat_materiel e ON e.id = m.etat_id
    SET m.statut = CASE
      WHEN EXISTS (SELECT 1 FROM affectations a WHERE a.materiel_id = m.id AND a.statut = 'en_cours') THEN 'affecte'
      WHEN e.libelle IN ('Réformé', 'Hors service', 'Hors d''usage') THEN 'reforme'
      WHEN e.libelle IN ('En panne', 'À réparer', 'En maintenance', 'Défectueux') THEN 'en_reparation'
      ELSE 'en_stock'
    END
  `);
  log('Statut des matériels existants initialisé.');
}

/** Attribue un numéro d'inventaire aux matériels qui n'en ont pas. */
async function completerNumerosInventaire() {
  const [resultat] = await sequelize.query(`
    UPDATE materiels
    SET code_inventaire = CONCAT('SNB-', YEAR(COALESCE(date_acquisition, created_at)), '-', LPAD(id, 5, '0'))
    WHERE code_inventaire IS NULL OR code_inventaire = ''
  `);
  if (resultat.affectedRows) log(`${resultat.affectedRows} numéro(s) d'inventaire attribué(s).`);

  const index = await qi.showIndex('materiels');
  const dejaUnique = index.some(
    (i) => i.unique && i.fields.length === 1 && i.fields[0].attribute === 'code_inventaire'
  );
  if (!dejaUnique) {
    await qi.addIndex('materiels', ['code_inventaire'], { unique: true, name: 'materiels_code_inventaire_unique' });
    log("Index d'unicité créé sur materiels.code_inventaire.");
  }
}

/** Classe les anciennes entrées du journal par domaine et action. */
async function classerJournal() {
  await sequelize.query(`
    UPDATE historique_mouvements SET
      entite = CASE
        WHEN type_mouvement IN ('Affectation', 'Retour', 'materiel') THEN 'materiel'
        WHEN type_mouvement = 'Suppression affectation' THEN 'affectation'
        WHEN type_mouvement IN ('agent') THEN 'agent'
        WHEN type_mouvement IN ('projet', 'projet_delete') THEN 'projet'
        WHEN type_mouvement = 'localisation' THEN 'referentiel'
        ELSE 'materiel'
      END,
      action = CASE
        WHEN type_mouvement = 'Affectation' THEN 'affectation'
        WHEN type_mouvement = 'Retour' THEN 'retour'
        WHEN type_mouvement IN ('Suppression affectation', 'projet_delete') THEN 'suppression'
        WHEN commentaire LIKE 'Ajout%' OR commentaire LIKE 'Nouvel%' OR commentaire LIKE '%créé%' THEN 'creation'
        WHEN commentaire LIKE 'Suppression%' THEN 'suppression'
        ELSE 'modification'
      END
    WHERE entite IS NULL OR action IS NULL
  `);
  log('Anciennes entrées du journal classées.');
}

async function initialiserReferentiels() {
  if ((await EtatMateriel.count()) === 0) {
    await EtatMateriel.bulkCreate(ETATS_PAR_DEFAUT);
    log('États physiques par défaut créés.');
  }
}

async function main() {
  try {
    await sequelize.authenticate();
    log('Connexion à la base établie.');

    await sequelize.sync();
    log('Tables vérifiées.');

    const ajoutees = await ajouterColonnes();
    if (ajoutees.has('materiels.statut')) await initialiserStatuts();
    await completerNumerosInventaire();
    if (ajoutees.has('historique_mouvements.entite')) await classerJournal();
    await initialiserReferentiels();

    if ((await User.count()) === 0) {
      log('Aucun compte utilisateur : créez l’administrateur avec « npm run admin:create ».');
    }
    log('Migration terminée.');
  } catch (error) {
    console.error('[migration] Échec :', error);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
}

main();
