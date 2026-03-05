const mysql = require('mysql2/promise');

async function fix() {
    let connection;
    try {
        console.log('Attempting direct MySQL connection...');
        connection = await mysql.createConnection({
            host: '127.0.0.1',
            user: 'root',
            password: '',
            database: 'gestion_materiel'
        });
        console.log('Direct Connection: SUCCESS');

        const queries = [
            'ALTER TABLE materiels MODIFY marque_id INTEGER NULL',
            'ALTER TABLE materiels MODIFY id_projet INTEGER NULL',
            'ALTER TABLE materiels MODIFY localisation_id INTEGER NULL',
            'ALTER TABLE materiels MODIFY type_id INTEGER NULL',
            'ALTER TABLE materiels MODIFY etat_id INTEGER NULL'
        ];

        for (const q of queries) {
            try {
                console.log(`Running: ${q}`);
                await connection.execute(q);
                console.log('Done.');
            } catch (err) {
                console.error(`Query failed: ${q}`, err.message);
            }
        }

        console.log('--- ALL DONE ---');
    } catch (err) {
        console.error('CONNECTION FAILED:', err.message);
    } finally {
        if (connection) await connection.end();
        process.exit();
    }
}

fix();
