const { Agent, Projet } = require('./models');

async function checkAgents() {
    try {
        const agents = await Agent.findAll({
            include: [{ model: Projet, as: 'projet' }],
            limit: 5,
            order: [['updatedAt', 'DESC']]
        });

        console.log('=== Derniers agents modifiés ===');
        agents.forEach(a => {
            console.log(`ID: ${a.id}`);
            console.log(`Nom: ${a.nom} ${a.prenom}`);
            console.log(`Projet ID: ${a.projet_id}, Projet Nom: ${a.projet ? a.projet.nom : 'NULL'}`);
            console.log('-------------------');
        });
        process.exit(0);
    } catch (error) {
        console.error('Erreur:', error);
        process.exit(1);
    }
}

checkAgents();
