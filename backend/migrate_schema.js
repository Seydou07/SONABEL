const { sequelize } = require('./models');

async function migrate() {
    const queryInterface = sequelize.getQueryInterface();
    
    try {
        console.log('Starting migration...');

        // 1. Table: users
        console.log('Updating users table...');
        const usersCols = await queryInterface.describeTable('users');
        if (!usersCols.projet_id) {
            await queryInterface.addColumn('users', 'projet_id', {
                type: require('sequelize').DataTypes.INTEGER,
                allowNull: true,
                references: { model: 'projets', key: 'id' },
                onDelete: 'SET NULL'
            });
            console.log('Added projet_id to users');
        }
        if (usersCols.service) {
            await queryInterface.removeColumn('users', 'service');
            console.log('Removed service from users');
        }

        // 2. Table: agents
        console.log('Updating agents table...');
        const agentsCols = await queryInterface.describeTable('agents');
        if (!agentsCols.projet_id) {
            await queryInterface.addColumn('agents', 'projet_id', {
                type: require('sequelize').DataTypes.INTEGER,
                allowNull: true,
                references: { model: 'projets', key: 'id' },
                onDelete: 'SET NULL'
            });
            console.log('Added projet_id to agents');
        }
        if (agentsCols.service) {
            await queryInterface.removeColumn('agents', 'service');
            console.log('Removed service from agents');
        }

        // 3. Table: projets
        console.log('Updating projets table...');
        const projetsCols = await queryInterface.describeTable('projets');
        if (projetsCols.service) {
            await queryInterface.removeColumn('projets', 'service');
            console.log('Removed service from projets');
        }

        // 4. Table: materiels
        console.log('Updating materiels table...');
        const materielsCols = await queryInterface.describeTable('materiels');
        if (materielsCols.service) {
            await queryInterface.removeColumn('materiels', 'service');
            console.log('Removed service from materiels');
        }

        // 5. Table: pv_reception
        console.log('Updating pv_reception table...');
        const pvCols = await queryInterface.describeTable('pv_reception');
        if (pvCols.service) {
            await queryInterface.removeColumn('pv_reception', 'service');
            console.log('Removed service from pv_reception');
        }

        console.log('Migration completed successfully!');
    } catch (error) {
        console.error('Migration failed:', error);
    } finally {
        await sequelize.close();
    }
}

migrate();
