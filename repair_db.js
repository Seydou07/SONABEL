const sequelize = require('./backend/config/database');

async function repairDb() {
    try {
        // Agents
        const [agentsColumns] = await sequelize.query('SHOW COLUMNS FROM agents');
        if (!agentsColumns.some(c => c.Field === 'service')) {
            console.log('Adding service column to agents...');
            await sequelize.query('ALTER TABLE agents ADD COLUMN service VARCHAR(100) NULL');
        }

        // Users
        const [usersColumns] = await sequelize.query('SHOW COLUMNS FROM users');
        if (!usersColumns.some(c => c.Field === 'service')) {
            console.log('Adding service column to users...');
            await sequelize.query('ALTER TABLE users ADD COLUMN service VARCHAR(100) NULL');
        }

        // Ensure admin is admin
        const [adminUser] = await sequelize.query('SELECT id, role FROM users WHERE username="admin"');
        if (adminUser.length > 0 && adminUser[0].role !== 'admin') {
            console.log('Restoring admin role...');
            await sequelize.query(`UPDATE users SET role='admin' WHERE id=${adminUser[0].id}`);
        } else if (adminUser.length === 0) {
            console.log('Admin user not found!');
        } else {
            console.log('Admin role is correct');
        }

        console.log('Repair completed successfully');
    } catch (error) {
        console.error('Repair failed:', error);
    } finally {
        process.exit();
    }
}

repairDb();
