// Script de diagnostic : vérifie l'état de id_projet dans la table Materiels
require('dotenv').config();
const { sequelize, Materiel, Projet } = require('./models');

async function check() {
  try {
    await sequelize.authenticate();
    console.log('✅ Connexion OK\n');
    
    const materiels = await Materiel.findAll({
      include: [{ model: Projet, as: 'projet', attributes: ['id', 'nom'] }],
      attributes: ['id', 'libelle', 'id_projet'],
      raw: false
    });
    
    console.log(`📦 Total matériels: ${materiels.length}\n`);
    console.log('ID | Libellé | id_projet | Projet');
    console.log('---|---------|-----------|-------');
    
    materiels.forEach(m => {
      const data = m.toJSON();
      console.log(`${data.id} | ${data.libelle} | ${data.id_projet || 'NULL'} | ${data.projet?.nom || '—'}`);
    });
    
    const withProject = materiels.filter(m => m.id_projet !== null).length;
    const withoutProject = materiels.filter(m => m.id_projet === null).length;
    
    console.log(`\n✅ Avec projet: ${withProject}`);
    console.log(`❌ Sans projet (id_projet = NULL): ${withoutProject}`);
    
    if (withoutProject > 0) {
      console.log('\n⚠️  PROBLÈME TROUVÉ: Certains matériels n\'ont pas de id_projet.');
      console.log('Le filtre Projet ne peut pas fonctionner sur ces matériels.');
      console.log('Solution: Assigner un projet à chaque matériel via l\'interface ou via SQL.');
    }
    
    process.exit(0);
  } catch (err) {
    console.error('❌ Erreur:', err.message);
    process.exit(1);
  }
}

check();
