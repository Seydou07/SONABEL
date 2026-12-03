/**
 * Chargement des données de démonstration.
 *
 * Usage : npm run db:seed
 *
 * ATTENTION : toutes les tables sont vidées avant le chargement. Le script
 * refuse de s'exécuter lorsque NODE_ENV=production.
 */
const bcrypt = require('bcryptjs');
const env = require('../src/config/env');
const {
  sequelize,
  User,
  Unite,
  Fonction,
  Localisation,
  TypeMateriel,
  Marque,
  EtatMateriel,
  Projet,
  MembreProjet,
  Agent,
  Materiel,
  Affectation,
  PvReception,
  Journal,
} = require('../src/models');
const data = require('./seed-data');

/** Date AAAA-MM-JJ décalée de `jours` par rapport à aujourd'hui. */
const jour = (jours = 0) => new Date(Date.now() + jours * 86400000).toISOString().slice(0, 10);
const ilYa = (jours) => new Date(Date.now() - jours * 86400000);

/** États physiques de démonstration et correspondance avec l'ancien référentiel. */
const ETATS = [
  { libelle: 'Neuf', couleur: '#1B7A33', description: 'Jamais utilisé' },
  { libelle: 'Bon état', couleur: '#45A863', description: 'Fonctionnel, sans défaut' },
  { libelle: 'Usagé', couleur: '#B58B00', description: 'Fonctionnel, signes d’usure' },
  { libelle: 'Défectueux', couleur: '#C2410C', description: 'Panne ou dysfonctionnement' },
  { libelle: "Hors d'usage", couleur: '#6B7280', description: 'Irréparable' },
];

/** Ancien libellé d'état -> [état physique, statut du matériel]. */
const CORRESPONDANCE_ETATS = {
  Neuf: ['Neuf', 'en_stock'],
  'Bon état': ['Bon état', 'en_stock'],
  Usagé: ['Usagé', 'en_stock'],
  'À réparer': ['Défectueux', 'en_reparation'],
  'En panne': ['Défectueux', 'en_reparation'],
  'En maintenance': ['Défectueux', 'en_reparation'],
  Endommagé: ['Défectueux', 'en_reparation'],
  Réformé: ["Hors d'usage", 'reforme'],
};

/** Ancien type de mouvement -> [entité, action]. */
const CORRESPONDANCE_JOURNAL = {
  Affectation: ['materiel', 'affectation'],
  Retour: ['materiel', 'retour'],
  'Suppression affectation': ['affectation', 'annulation'],
  agent: ['agent', 'modification'],
  materiel: ['materiel', 'modification'],
  projet: ['projet', 'creation'],
  localisation: ['referentiel', 'creation'],
};

const LIBELLES_ACTION = {
  affectation: 'Affectation',
  retour: 'Retour',
  annulation: 'Annulation',
  modification: 'Modification',
  creation: 'Création',
};

/** Comptes de démonstration. */
const COMPTES = [
  { username: 'admin', password: 'Admin2026!', role: 'admin', nom: 'ADMINISTRATEUR', prenom: 'Système', email: 'admin@demo.local' },
  { username: 'gestionnaire', password: 'Gestion2026!', role: 'manager', nom: 'OUÉDRAOGO', prenom: 'Awa', email: 'gestionnaire@demo.local', unite: 'DIT' },
  { username: 'operateur', password: 'Operateur2026!', role: 'user', nom: 'COMPAORÉ', prenom: 'Mariam', email: 'operateur@demo.local', unite: 'DAF' },
];

async function viderTables() {
  await sequelize.query('SET FOREIGN_KEY_CHECKS = 0');
  const tables = [
    'users', 'pv_reception_affectations', 'pv_reception', 'affectations', 'affectation_agents',
    'historique_mouvements', 'materiels', 'agents', 'projets', 'localisations', 'fonction',
    'types_materiel', 'marques', 'etat_materiel', 'unites',
  ];
  for (const table of tables) await sequelize.query(`TRUNCATE TABLE \`${table}\``);
  await sequelize.query('SET FOREIGN_KEY_CHECKS = 1');
}

/** Crée les enregistrements et retourne un index clé -> identifiant. */
async function creer(Model, lignes, cle, transformer = (l) => l) {
  const index = {};
  for (const ligne of lignes) {
    const enregistrement = await Model.create(await transformer(ligne));
    index[ligne[cle]] = enregistrement.id;
  }
  return index;
}

async function main() {
  if (env.isProduction) {
    console.error('[seed] Refusé : les données de démonstration ne doivent pas être chargées en production.');
    process.exitCode = 1;
    return;
  }

  try {
    await sequelize.authenticate();
    await sequelize.sync();
    await viderTables();
    console.log('[seed] Tables vidées.');

    // Organigramme (les unités parentes sont déclarées avant leurs enfants)
    const unites = {};
    for (const u of data.UNITS) {
      const unite = await Unite.create({
        code: u.code,
        nom: u.nom,
        sigle: u.sigle,
        type_unite: u.type_unite,
        description: u.description,
        parent_id: u.parent ? unites[u.parent] : null,
      });
      unites[u.code] = unite.id;
    }

    const fonctions = await creer(Fonction, data.FONCTIONS, 'nom');
    const localisations = await creer(Localisation, data.LOCALISATIONS, 'nom', (l) => ({
      nom: l.nom,
      type_localisation: 'magasin',
      adresse: l.adresse,
      ville: l.ville,
      pays: l.pays,
      service: l.service,
      description: l.description,
      unite_id: l.unite ? unites[l.unite] : null,
    }));
    const types = await creer(TypeMateriel, data.TYPES, 'nom');
    const marques = await creer(Marque, data.MARQUES, 'nom');
    const etats = await creer(EtatMateriel, ETATS, 'libelle');

    const projets = await creer(Projet, data.PROJETS, 'nom', (p) => ({
      nom: p.nom,
      description: p.description,
      date_debut: jour(p.debut),
      date_fin: jour(p.fin),
      statut: p.statut,
      budget: p.budget,
      unite_id: unites[p.unite],
    }));

    const agents = await creer(Agent, data.AGENTS, 'matricule', (a) => ({
      matricule: a.matricule,
      nom: a.nom.toUpperCase(),
      prenom: a.prenom,
      date_naissance: a.naissance,
      telephone: a.tel,
      email: a.email,
      actif: true,
      fonction_id: fonctions[a.fonction],
      unite_id: unites[a.unite],
      projet_id: a.projet ? projets[a.projet] : null,
    }));

    for (const m of data.MULTI_AFFECTATIONS) {
      for (const p of m.projets) {
        await MembreProjet.create({ agent_id: agents[m.agent], projet_id: projets[p], date_debut: jour(-60) });
      }
    }
    // Un responsable par projet : le premier membre déclaré
    for (const m of data.MULTI_AFFECTATIONS) {
      await Projet.update(
        { responsable_id: agents[m.agent] },
        { where: { id: projets[m.projets[0]], responsable_id: null } }
      );
    }

    const pvs = {};
    for (const pv of data.PVS) {
      const enregistrement = await PvReception.create({
        numero_marche: pv.marche,
        objet: pv.objet,
        date_reception: jour(pv.reception),
        lieu: pv.lieu,
        observations: pv.observations,
        projet_id: projets[pv.projet],
        agent_id: agents[pv.agent],
        unite_id: unites[pv.unite],
      });
      pvs[pv.projet] = enregistrement.id;
    }

    const materiels = {};
    for (const m of data.MATERIELS) {
      const [etat, statut] = CORRESPONDANCE_ETATS[m.etat] || ['Bon état', 'en_stock'];
      const materiel = await Materiel.create({
        libelle: m.libelle,
        numero_serie: m.sn,
        date_acquisition: jour(m.acquisition),
        date_fin_garantie: jour(m.acquisition + 730),
        valeur: m.valeur,
        description: m.description,
        statut,
        type_id: types[m.type],
        etat_id: etats[etat],
        marque_id: marques[m.marque],
        localisation_id: m.localisation ? localisations[m.localisation] : localisations['Magasin Central'],
        projet_id: m.projet ? projets[m.projet] : null,
        pv_reception_id: m.projet ? pvs[m.projet] || null : null,
        unite_id: unites[m.unite],
      });
      await materiel.update({
        code_inventaire: `SNB-${jour(m.acquisition).slice(0, 4)}-${String(materiel.id).padStart(5, '0')}`,
      });
      materiels[m.sn] = materiel;
    }

    for (const a of data.AFFECTATIONS) {
      const materiel = materiels[a.mat];
      const agent = await Agent.findByPk(agents[a.agent]);
      const [etatSortie] = CORRESPONDANCE_ETATS[a.etatSortie] || ['Bon état'];
      const [etatRetour] = a.etatRetour ? CORRESPONDANCE_ETATS[a.etatRetour] : [null];
      await Affectation.create({
        materiel_id: materiel.id,
        agent_id: agent.id,
        unite_id: agent.unite_id,
        projet_id: a.projet ? projets[a.projet] : null,
        date_affectation: jour(a.aff),
        date_retour: a.retour !== null ? jour(a.retour) : null,
        date_retour_effective: a.retourEffectif ? jour(a.retourEffectif) : null,
        etat_sortie: etats[etatSortie],
        etat_retour: etatRetour ? etats[etatRetour] : null,
        destination_retour: a.destination ? 'Magasin Central' : null,
        commentaire: a.commentaire,
        commentaire_retour: a.commentaireRetour || null,
        statut: a.statut,
        created_by: 'admin',
      });
      if (a.statut === 'en_cours') await materiel.update({ statut: 'affecte' });
    }

    for (const h of data.HISTORIQUES) {
      const [entite, action] = CORRESPONDANCE_JOURNAL[h.type] || ['materiel', 'modification'];
      const sortie = action === 'affectation';
      await Journal.create({
        date_mouvement: ilYa(h.when),
        entite,
        action,
        type_mouvement: LIBELLES_ACTION[action],
        materiel_id: h.mat ? materiels[h.mat].id : null,
        ancien_agent_id: !sortie && h.agent ? agents[h.agent] : null,
        nouvel_agent_id: sortie && h.agent ? agents[h.agent] : null,
        ancien_projet_id: !sortie && h.projet ? projets[h.projet] : null,
        nouveau_projet_id: sortie && h.projet ? projets[h.projet] : null,
        unite_id: h.mat ? materiels[h.mat].unite_id : null,
        commentaire: h.commentaire,
        created_by: 'admin',
      });
    }

    for (const compte of COMPTES) {
      await User.create({
        ...compte,
        password: await bcrypt.hash(compte.password, 10),
        actif: true,
        unite_id: compte.unite ? unites[compte.unite] : null,
      });
    }

    console.log('[seed] Données de démonstration chargées.');
    console.log('[seed] Comptes :');
    COMPTES.forEach((c) => console.log(`         ${c.username.padEnd(14)} ${c.password}  (${c.role})`));
  } catch (error) {
    console.error('[seed] Échec :', error);
    process.exitCode = 1;
  } finally {
    await sequelize.close();
  }
}

main();
