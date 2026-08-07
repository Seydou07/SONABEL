const { Agent, Projet, Materiel, Affectation, Historique } = require('../models');
const { Op } = require('sequelize');

exports.getStats = async (req, res) => {
    try {
        const today = new Date();
        const nextMonth = new Date();
        nextMonth.setDate(today.getDate() + 30);

        const whereClause = req.projectFilter || {};

        const [
            totalAgents,
            totalProjets,
            totalMateriels,
            totalAffectations,
            projetsAlerte,
            retoursEnRetard,
            activiteRecente
        ] = await Promise.all([
            Agent.count({ where: whereClause }),
            Projet.count({ where: whereClause.projet_id ? { id: whereClause.projet_id } : {} }),
            Materiel.count({ where: whereClause }),
            Affectation.count({ 
                where: { 
                    ...whereClause,
                    statut: 'en_cours' 
                } 
            }),
            // Projets qui arrivent à terme dans les 30 prochains jours
            Projet.findAll({
                where: {
                    ...(whereClause.projet_id ? { id: whereClause.projet_id } : {}),
                    statut: 'en_cours',
                    date_fin: {
                        [Op.lte]: nextMonth.toISOString().split('T')[0]
                    }
                },
                attributes: ['id', 'nom', 'date_fin', 'statut'],
                limit: 10,
                order: [['date_fin', 'ASC']]
            }),
            // Matériels en retard de retour
            Affectation.findAll({
                where: {
                    ...whereClause,
                    statut: 'en_cours',
                    date_retour: {
                        [Op.not]: null,
                        [Op.lt]: today.toISOString().split('T')[0]
                    }
                },
                include: [
                    { model: Materiel, attributes: ['id', 'libelle', 'numero_serie'] },
                    { model: Agent, attributes: ['id', 'nom', 'prenom'] }
                ],
                attributes: ['id', 'date_retour', 'date_affectation'],
                limit: 10,
                order: [['date_retour', 'ASC']]
            }),
            // Activité récente (5 derniers événements)
            Historique.findAll({
                where: whereClause,
                include: [
                    { model: Materiel, attributes: ['id', 'libelle', 'numero_serie'] },
                    { model: Agent, as: 'ancienAgent', attributes: ['id', 'nom', 'prenom'] },
                    { model: Agent, as: 'nouvelAgent', attributes: ['id', 'nom', 'prenom'] }
                ],
                order: [['date_mouvement', 'DESC']],
                limit: 5
            })
        ]);

        res.json({
            totalAgents,
            totalProjets,
            totalMateriels,
            totalAffectations,
            alerts: {
                projets: projetsAlerte,
                retours: retoursEnRetard
            },
            activiteRecente
        });
    } catch (error) {
        console.error('Erreur récupération stats:', error);
        res.status(500).json({ message: 'Erreur lors de la récupération des statistiques' });
    }
};
