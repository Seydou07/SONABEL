const { Projet, Historique, Agent, Affectation, User, AffectationAgent, sequelize } = require('./backend/models');

async function debugDelete(id) {
  try {
    const p = await Projet.findByPk(id);
    if (!p) {
      console.log('Project not found:', id);
      return;
    }
    console.log('Inspecting Project:', p.nom);

    const hists = await Historique.findAll({
      where: {
        [require('sequelize').Op.or]: [
          { ancien_projet_id: id },
          { nouvel_projet_id: id }
        ]
      }
    });
    console.log(`Found ${hists.length} history records for project ${id}`);
    
    const agents = await Agent.findAll({ where: { projet_id: id } });
    console.log(`Found ${agents.length} agents for project ${id}`);

    const affs = await Affectation.findAll({ where: { projet_id: id } });
    console.log(`Found ${affs.length} affectations for project ${id}`);

    // Test a dry-run update
    const t = await sequelize.transaction();
    try {
      await Historique.update({ ancien_projet_id: null }, { where: { ancien_projet_id: id }, transaction: t });
      await Historique.update({ nouvel_projet_id: null }, { where: { nouvel_projet_id: id }, transaction: t });
      console.log('Updates on Historique dry-run: SUCCESS');
      await t.rollback();
    } catch (e) {
      console.error('Updates on Historique dry-run: FAILED', e.message);
      await t.rollback();
    }

  } catch (error) {
    console.error('Debug script failed:', error);
  } finally {
    process.exit();
  }
}

debugDelete(16);
