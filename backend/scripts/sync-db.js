// scripts/sync-db.js
require('dotenv').config();
const { sequelize } = require('../models');

async function syncDB() {
  try {
    console.log('⏳ Connexion à la base de données...');
    await sequelize.authenticate();
    console.log('✅ Connexion réussie.');

    console.log('⏳ Synchronisation des modèles (mode ALTER)...');
    // alter: true permet de mettre à jour les tables existantes sans supprimer les données
    await sequelize.sync({ alter: true });
    console.log('✅ Base de données mise à jour avec succès.');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Erreur lors de la synchronisation :', error);
    process.exit(1);
  }
}

syncDB();
