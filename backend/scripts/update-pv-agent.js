const mysql = require('mysql2/promise');
require('dotenv').config();

async function executerMiseAJour() {
  try {
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || '127.0.0.1',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'gestion_materiel'
    });

    console.log('Mise à jour de la table pv_reception en cours...');
    
    // 1. Ajouter la colonne agent_id
    await connection.execute("ALTER TABLE pv_reception ADD COLUMN agent_id INT DEFAULT NULL");
    console.log('✅ Succès : La colonne "agent_id" a bien été ajoutée !');

    // 2. Ajouter la clé étrangère (optionnel mais recommandé pour l'intégrité des données)
    try {
      await connection.execute("ALTER TABLE pv_reception ADD CONSTRAINT fk_pv_agent FOREIGN KEY (agent_id) REFERENCES agents(id) ON DELETE SET NULL ON UPDATE CASCADE");
      console.log('✅ Succès : La relation avec la table "agents" (clé étrangère) a été ajoutée !');
    } catch (fkError) {
      if (fkError.code === 'ER_DUP_KEYNAME') {
        console.log('✅ La relation avec la table "agents" existe déjà.');
      } else {
        console.log('⚠️ La colonne a été ajoutée, mais la clé étrangère a eu une erreur (ce n\'est pas bloquant) :', fkError.message);
      }
    }

    await connection.end();
    
    // Le serveur peut maintenant démarrer sans problème
  } catch (error) {
    if (error.code === 'ER_DUP_FIELDNAME') {
      console.log('✅ Tout est bon : La colonne "agent_id" existe déjà sur ce serveur !');
    } else {
      console.error('❌ Erreur :', error.message);
    }
  }
}

executerMiseAJour();
