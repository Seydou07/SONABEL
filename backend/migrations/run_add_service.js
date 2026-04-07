const mysql = require('mysql2/promise');

async function runMigration() {
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'gestion_materiel'
    });

    console.log('Ajout de la colonne service à la table localisations...');
    
    await connection.execute("ALTER TABLE localisations ADD COLUMN service ENUM('SONABEL', 'PDCEL') DEFAULT NULL");
    console.log('✅ Colonne service ajoutée');
    
    await connection.end();
    console.log('🎉 Migration terminée avec succès!');
    
  } catch (error) {
    if (error.code === 'ER_DUP_FIELDNAME') {
      console.log('ℹ️ La colonne service existe déjà');
    } else {
      console.error('❌ Erreur lors de la migration:', error);
    }
  }
}

runMigration();
