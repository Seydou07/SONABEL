const sequelize = require('./backend/config/database');
const { Materiel } = require('./backend/models');

async function diagnostic() {
    try {
        console.log('--- DIAGNOSTIC START ---');
        await sequelize.authenticate();
        console.log('DB Connection: OK');

        const [columns] = await sequelize.query('SHOW COLUMNS FROM materiels');
        console.log('--- COLUMNS ---');
        columns.forEach(c => {
            console.log(`${c.Field}: ${c.Type}, Null: ${c.Null}, Key: ${c.Key}, Default: ${c.Default}`);
        });

        const [createTable] = await sequelize.query('SHOW CREATE TABLE materiels');
        console.log('--- CREATE TABLE ---');
        console.log(createTable[0]['Create Table']);

        console.log('--- DIAGNOSTIC END ---');
    } catch (err) {
        console.error('DIAGNOSTIC FAILED:', err);
    } finally {
        process.exit();
    }
}

diagnostic();
