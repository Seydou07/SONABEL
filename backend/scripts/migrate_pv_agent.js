// scripts/migrate_pv_agent.js
// Ajoute la colonne agent_id à la table pv_reception si elle n'existe pas.
require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const sequelize = require('../config/database');

async function migrate() {
  try {
    await sequelize.authenticate();
    console.log('✅ Connexion DB OK');

    // Check if the column already exists
    const [rows] = await sequelize.query(`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = DATABASE() 
        AND TABLE_NAME = 'pv_reception' 
        AND COLUMN_NAME = 'agent_id'
    `);

    if (rows.length > 0) {
      console.log('✅ Colonne agent_id existe déjà.');
    } else {
      await sequelize.query(`ALTER TABLE pv_reception ADD COLUMN agent_id INT NULL`);
      console.log('✅ Colonne agent_id ajoutée avec succès.');
    }

    process.exit(0);
  } catch (err) {
    console.error('❌ Erreur migration:', err.message);
    process.exit(1);
  }
}

migrate();
