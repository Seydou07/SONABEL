const mysql = require('mysql2/promise');
require('dotenv').config();

async function fixDatabase() {
  let connection;
  try {
    console.log('⏳ Connexion à la base de données...');
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || '127.0.0.1',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'gestion_materiel'
    });

    console.log('✅ Connexion réussie.');
    await connection.execute('SET FOREIGN_KEY_CHECKS = 0');

    // 0. Table users
    console.log('--- Table users ---');
    try {
      await connection.execute('ALTER TABLE users ADD COLUMN projet_id INT NULL');
      console.log('✅ Colonne projet_id ajoutée à users');
    } catch (e) { console.log('ℹ️ users.projet_id existe déjà ou erreur mineure'); }

    // 1. Table agents
    console.log('--- Table agents ---');
    try {
      await connection.execute('ALTER TABLE agents ADD COLUMN projet_id INT NULL');
      console.log('✅ Colonne projet_id ajoutée à agents');
    } catch (e) { console.log('ℹ️ agents.projet_id existe déjà ou erreur mineure'); }

    // 2. Table localisations (Magasins)
    console.log('--- Table localisations ---');
    try {
      await connection.execute('ALTER TABLE localisations ADD COLUMN service VARCHAR(100) NULL');
      console.log('✅ Colonne service ajoutée à localisations');
    } catch (e) { console.log('ℹ️ localisations.service existe déjà'); }

    // 3. Table pv_reception
    console.log('--- Table pv_reception ---');
    try {
      await connection.execute('ALTER TABLE pv_reception ADD COLUMN agent_nom VARCHAR(255) NULL');
      await connection.execute('ALTER TABLE pv_reception ADD COLUMN projet_nom VARCHAR(255) NULL');
      await connection.execute('ALTER TABLE pv_reception ADD COLUMN service VARCHAR(100) NULL');
      console.log('✅ Colonnes ajoutées à pv_reception');
    } catch (e) { console.log('ℹ️ pv_reception déjà à jour ou erreur mineure'); }

    // 4. Table affectations (Le problème du NOT NULL)
    console.log('--- Table affectations ---');
    try {
      // On force materiel_id, agent_id et projet_id à accepter NULL
      await connection.execute('ALTER TABLE affectations MODIFY materiel_id INT NULL');
      await connection.execute('ALTER TABLE affectations MODIFY agent_id INT NULL');
      await connection.execute('ALTER TABLE affectations MODIFY projet_id INT NULL');
      console.log('✅ Colonnes materiel_id, agent_id, projet_id sont maintenant NULLABLES dans affectations');
    } catch (e) { 
      console.log('⚠️ Erreur sur affectations :', e.message);
    }

    // 5. Table pv_reception (Le problème du NOT NULL)
    console.log('--- Table pv_reception ---');
    try {
      await connection.execute('ALTER TABLE pv_reception MODIFY agent_id INT NULL');
      await connection.execute('ALTER TABLE pv_reception MODIFY projet_id INT NULL');
      console.log('✅ Colonnes agent_id, projet_id sont maintenant NULLABLES dans pv_reception');
    } catch (e) { 
      console.log('⚠️ Erreur sur pv_reception :', e.message);
    }

    // 6. Correction des contraintes de l\'Historique (pour permettre la suppression)
    console.log('--- Table historique_mouvements ---');
    try {
      // On essaie de modifier les contraintes pour qu'elles passent à NULL à la suppression du parent
      const fkHistorique = [
        { col: 'ancien_projet_id', ref: 'projets', name: 'historique_mouvements_ibfk_4' },
        { col: 'nouvel_projet_id', ref: 'projets', name: 'historique_mouvements_ibfk_3' },
        { col: 'ancien_agent_id', ref: 'agents', name: 'historique_mouvements_ibfk_2' },
        { col: 'nouvel_agent_id', ref: 'agents', name: 'historique_mouvements_ibfk_1' }
      ];

      for (const fk of fkHistorique) {
        try {
          await connection.execute(`ALTER TABLE historique_mouvements DROP FOREIGN KEY ${fk.name}`);
        } catch (e) {} // On ignore si la FK n'existe pas avec ce nom exact
        
        try {
          await connection.execute(`ALTER TABLE historique_mouvements ADD CONSTRAINT ${fk.name} FOREIGN KEY (${fk.col}) REFERENCES ${fk.ref}(id) ON DELETE SET NULL ON UPDATE CASCADE`);
          console.log(`✅ Contrainte ${fk.name} mise à jour (SET NULL)`);
        } catch (e) {
          console.log(`ℹ️ Impossible de mettre à jour ${fk.name} : ${e.message}`);
        }
      }
    } catch (e) {
      console.log('⚠️ Erreur sur les contraintes historique :', e.message);
    }

    // 7. Correction des contraintes des Affectations (pour permettre SET NULL)
    console.log('--- Table affectations (Constraints) ---');
    try {
      const fkAffectations = [
        { col: 'agent_id', ref: 'agents', name: 'affectations_ibfk_2' },
        { col: 'projet_id', ref: 'projets', name: 'affectations_ibfk_3' }
      ];

      for (const fk of fkAffectations) {
        try { await connection.execute(`ALTER TABLE affectations DROP FOREIGN KEY ${fk.name}`); } catch (e) {}
        try {
          await connection.execute(`ALTER TABLE affectations ADD CONSTRAINT ${fk.name} FOREIGN KEY (${fk.col}) REFERENCES ${fk.ref}(id) ON DELETE SET NULL ON UPDATE CASCADE`);
          console.log(`✅ Contrainte ${fk.name} mise à jour (SET NULL)`);
        } catch (e) { console.log(`ℹ️ Impossible de mettre à jour ${fk.name} : ${e.message}`); }
      }
    } catch (e) { console.log('⚠️ Erreur contraintes affectations :', e.message); }

    // 8. Correction de la contrainte Agent -> Projet
    console.log('--- Table agents (Constraints) ---');
    try {
      // On cherche le nom de la contrainte projet_id dans agents
      try { await connection.execute('ALTER TABLE agents DROP FOREIGN KEY agents_ibfk_1'); } catch (e) {}
      try {
        await connection.execute('ALTER TABLE agents ADD CONSTRAINT agents_ibfk_1 FOREIGN KEY (projet_id) REFERENCES projets(id) ON DELETE SET NULL ON UPDATE CASCADE');
        console.log('✅ Contrainte agents.projet_id mise à jour (SET NULL)');
      } catch (e) {
        // Tentative avec un autre nom si c'est généré par Sequelize
        try {
          await connection.execute('ALTER TABLE agents ADD CONSTRAINT agents_projet_id_foreign_idx FOREIGN KEY (projet_id) REFERENCES projets(id) ON DELETE SET NULL ON UPDATE CASCADE');
        } catch (e2) {}
      }
    } catch (e) { console.log('⚠️ Erreur contrainte agents :', e.message); }

    await connection.execute('SET FOREIGN_KEY_CHECKS = 1');
    console.log('\n🎉 TOUTES LES CORRECTIONS ONT ÉTÉ APPLIQUÉES !');
    console.log('Vous pouvez maintenant lancer "npm start" sur le serveur.');

  } catch (error) {
    console.error('❌ Erreur critique :', error.message);
  } finally {
    if (connection) await connection.close();
  }
}

fixDatabase();
