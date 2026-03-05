// migrate-pv.js — One-time migration script
const sequelize = require('./config/database');

async function migrate() {
    try {
        await sequelize.authenticate();
        console.log('Connected to database');

        // Add details column to historique_mouvements
        const [histCols] = await sequelize.query('SHOW COLUMNS FROM historique_mouvements');
        const histColNames = histCols.map(c => c.Field);

        if (!histColNames.includes('details')) {
            await sequelize.query('ALTER TABLE historique_mouvements ADD COLUMN details TEXT NULL');
            console.log('✅ Column details added to historique_mouvements');
        } else {
            console.log('✅ Column details already exists');
        }

        // Ensure fichier_original in pv_reception
        const [pvCols] = await sequelize.query('SHOW COLUMNS FROM pv_reception');
        const pvColNames = pvCols.map(c => c.Field);

        if (!pvColNames.includes('fichier_original')) {
            await sequelize.query('ALTER TABLE pv_reception ADD COLUMN fichier_original VARCHAR(255) NULL AFTER fichier');
            console.log('✅ Column fichier_original added');
        } else {
            console.log('✅ Column fichier_original already exists');
        }

        if (!pvColNames.includes('projet_id')) {
            await sequelize.query('ALTER TABLE pv_reception ADD COLUMN projet_id INT NULL');
            console.log('✅ Column projet_id added');
        } else {
            console.log('✅ Column projet_id already exists');
        }

        // Make materiel_id nullable in historique
        try {
            await sequelize.query('ALTER TABLE historique_mouvements MODIFY COLUMN materiel_id INT NULL');
            console.log('✅ historique_mouvements.materiel_id set to nullable');
        } catch (e) {
            console.log('⚠️ historique modification skipped:', e.message);
        }

        console.log('Migration complete!');
        process.exit(0);
    } catch (error) {
        console.error('Migration error:', error.message);
        process.exit(1);
    }
}

migrate();
