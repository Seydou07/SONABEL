const sequelize = require('./config/database');
require('./models'); // Charge tous les modèles pour que Sequelize les connaisse

async function updateDatabase() {
  try {
    console.log('⏳ Connexion à la base de données via Sequelize...');
    await sequelize.authenticate();
    console.log('✅ Connexion réussie.');

    console.log('⏳ Désactivation temporaire des contraintes de clés étrangères...');
    await sequelize.query('SET FOREIGN_KEY_CHECKS = 0');

    console.log('⏳ Mise à jour de TOUTES les tables (ajout des colonnes manquantes)...');
    
    // sync({ alter: true }) va lire tous les modèles et ajouter les colonnes manquantes
    await sequelize.sync({ alter: true });
    
    console.log('⏳ Réactivation des contraintes de clés étrangères...');
    await sequelize.query('SET FOREIGN_KEY_CHECKS = 1');
    
    console.log('🎉 Mise à jour de la base de données terminée avec succès !');
  } catch (error) {
    console.error('❌ Erreur lors de la mise à jour via Sequelize :', error);
  } finally {
    await sequelize.close();
  }
}

updateDatabase();
