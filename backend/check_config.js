const { TypeMateriel, Marque, Localisation, EtatMateriel } = require('./models');

async function checkConfig() {
    try {
        const [types, marques, locs, etats] = await Promise.all([
            TypeMateriel.findAll(),
            Marque.findAll(),
            Localisation.findAll(),
            EtatMateriel.findAll()
        ]);

        console.log('--- Config Data ---');
        console.log('Types:', types.map(t => ({ id: t.id, nom: t.nom })));
        console.log('Marques:', marques.map(m => ({ id: m.id, nom: m.nom })));
        console.log('Localisations:', locs.map(l => ({ id: l.id, nom: l.nom })));
        console.log('Etats:', etats.map(e => ({ id: e.id, libelle: e.libelle })));
        process.exit(0);
    } catch (error) {
        console.error('Error:', error);
        process.exit(1);
    }
}

checkConfig();
