const sequelize = require('./backend/config/database');

async function repairAll() {
    try {
        console.log('Starting full database repair...');

        // 1. Check Materiels
        const [materielsCols] = await sequelize.query('SHOW COLUMNS FROM materiels');
        const mColNames = materielsCols.map(c => c.Field);

        if (!mColNames.includes('service')) {
            console.log('Adding service to materiels...');
            await sequelize.query('ALTER TABLE materiels ADD COLUMN service VARCHAR(100) NULL');
        }

        if (!mColNames.includes('description')) {
            console.log('Adding description to materiels...');
            await sequelize.query('ALTER TABLE materiels ADD COLUMN description TEXT NULL');
        }

        // 2. Check Historique
        const [histCols] = await sequelize.query('SHOW COLUMNS FROM historique_mouvements');
        const hColNames = histCols.map(c => c.Field);

        if (!hColNames.includes('details')) {
            console.log('Adding details to historique_mouvements...');
            await sequelize.query('ALTER TABLE historique_mouvements ADD COLUMN details TEXT NULL');
        }

        if (!hColNames.includes('materiel_id')) {
            if (hColNames.includes('id_materiel')) {
                console.log('Renaming id_materiel to materiel_id...');
                await sequelize.query('ALTER TABLE historique_mouvements CHANGE id_materiel materiel_id INT NULL');
            } else if (hColNames.includes('materielId')) {
                console.log('Renaming materielId to materiel_id...');
                await sequelize.query('ALTER TABLE historique_mouvements CHANGE materielId materiel_id INT NULL');
            } else {
                console.log('Adding materiel_id to historique_mouvements...');
                await sequelize.query('ALTER TABLE historique_mouvements ADD COLUMN materiel_id INT NULL');
            }
        }

        console.log('✅ Repair completed successfully');
    } catch (error) {
        console.error('❌ Repair failed:', error.message);
    } finally {
        process.exit();
    }
}

repairAll();
