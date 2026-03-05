const mysql = require('mysql2/promise');

async function runMigration() {
  try {
    const connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'gestion_materiel'
    });

    console.log('Ajout de la colonne projet_id à la table agents...');
    
    // Ajouter la colonne projet_id
    await connection.execute('ALTER TABLE agents ADD COLUMN projet_id INT NULL');
    console.log('✅ Colonne projet_id ajoutée');
    
    // Ajouter la contrainte de clé étrangère
    await connection.execute('ALTER TABLE agents ADD CONSTRAINT fk_agents_projet FOREIGN KEY (projet_id) REFERENCES projets(id) ON DELETE SET NULL');
    console.log('✅ Contrainte de clé étrangère ajoutée');
    
    await connection.end();
    console.log('🎉 Migration terminée avec succès!');
    
  } catch (error) {
    if (error.code === 'ER_DUP_FIELDNAME') {
      console.log('ℹ️ La colonne projet_id existe déjà');
    } else if (error.code === 'ER_DUP_CONSTRAINT') {
      console.log('ℹ️ La contrainte existe déjà');
    } else {
      console.error('❌ Erreur lors de la migration:', error);
    }
  }
}

runMigration();
