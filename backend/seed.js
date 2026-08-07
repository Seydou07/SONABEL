// backend/seed.js
const bcrypt = require('bcryptjs');
const sequelize = require('./config/database');
const {
  User, Unite, Fonction, Localisation, TypeMateriel, Marque,
  EtatMateriel, Projet, Agent, AffectationAgent, Materiel,
  Affectation, PvReception, Historique
} = require('./models');

const dateOnly = (offsetDays = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const j = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${j}`;
};

const ago = (days) => new Date(Date.now() - days * 86400000);

const truncateAll = async () => {
  await sequelize.query('SET FOREIGN_KEY_CHECKS = 0');
  const tables = [
    'users', 'pv_reception_affectations', 'pv_reception', 'affectations',
    'affectation_agents', 'historique_mouvements', 'materiels', 'agents',
    'projets', 'localisations', 'fonction', 'types_materiel', 'marques',
    'etat_materiel', 'unites'
  ];
  for (const t of tables) {
    await sequelize.query(`TRUNCATE TABLE ${t}`);
  }
  await sequelize.query('SET FOREIGN_KEY_CHECKS = 1');
};

const UNITS = [
  { code: 'DG', nom: 'Direction Générale', sigle: 'DG', type_unite: 'direction', description: 'Direction Générale de la société' },
  { code: 'DAGE', nom: 'Direction des Affaires Générales et de l\'Équipement', sigle: 'DAGE', type_unite: 'direction', description: 'Gestion du patrimoine, de l\'équipement et du transport', parent: 'DG' },
  { code: 'DAF', nom: 'Direction Administrative et Financière', sigle: 'DAF', type_unite: 'direction', description: 'Gestion administrative et financière', parent: 'DG' },
  { code: 'DRH', nom: 'Direction des Ressources Humaines', sigle: 'DRH', type_unite: 'direction', description: 'Gestion du personnel et de la formation', parent: 'DG' },
  { code: 'DIT', nom: 'Direction de l\'Informatique et des Télécommunications', sigle: 'DIT', type_unite: 'direction', description: 'Systèmes d\'information et télécommunications', parent: 'DG' },
  { code: 'DIT-SINF', nom: 'Service Informatique', sigle: 'SINF', type_unite: 'service', description: 'Exploitation des applications métier', parent: 'DIT' },
  { code: 'DIT-SR', nom: 'Service Réseaux et Télécoms', sigle: 'SR', type_unite: 'service', description: 'Réseaux, liaison spécialisée et téléphonie IP', parent: 'DIT' },
  { code: 'DIT-DIV', nom: 'Division Études et Développement', sigle: 'DIV-ED', type_unite: 'division', description: 'Développement logiciel et études techniques', parent: 'DIT' },
  { code: 'DDM', nom: 'Direction de la Distribution et de la Maintenance', sigle: 'DDM', type_unite: 'direction', description: 'Distribution, maintenance et exploitation du réseau', parent: 'DG' },
  { code: 'DDM-SM', nom: 'Service Maintenance', sigle: 'SM', type_unite: 'service', description: 'Maintenance des équipements et du réseau', parent: 'DDM' },
  { code: 'DDM-SMC', nom: 'Service Magasin Central', sigle: 'SMC', type_unite: 'service', description: 'Stockage et gestion des stocks du magasin central', parent: 'DDM' },
  { code: 'DPE', nom: 'Direction de la Planification et des Études', sigle: 'DPE', type_unite: 'direction', description: 'Planification, études et suivi des projets', parent: 'DG' },
  { code: 'DPE-CEP', nom: 'Cellule Études de Projets', sigle: 'CEP', type_unite: 'cellule', description: 'Études techniques et ingénierie des projets', parent: 'DPE' },
  { code: 'DCC', nom: 'Direction du Contrôle de la Clientèle', sigle: 'DCC', type_unite: 'direction', description: 'Contrôle de la clientèle et de l\'énergie vendue', parent: 'DG' },
  { code: 'DCC-CE', nom: 'Cellule Énergie Vendue', sigle: 'CE', type_unite: 'cellule', description: 'Comptage et suivi de l\'énergie vendue', parent: 'DCC' },
  { code: 'DRL', nom: 'Direction Régionale de l\'Ouest', sigle: 'DRL', type_unite: 'direction', description: 'Direction régionale de Bobo-Dioulasso', parent: 'DG' },
  { code: 'DRN', nom: 'Direction Régionale du Nord', sigle: 'DRN', type_unite: 'direction', description: 'Direction régionale de Ouahigouya', parent: 'DG' }
];

const FONCTIONS = [
  { nom: 'Directeur', description: 'Responsable d\'une direction' },
  { nom: 'Directeur Général', description: 'Premier responsable de la société' },
  { nom: 'Chef de Service', description: 'Responsable d\'un service' },
  { nom: 'Chef de Département', description: 'Responsable d\'un département' },
  { nom: 'Chef de Division', description: 'Responsable d\'une division' },
  { nom: 'Chef de Cellule', description: 'Responsable d\'une cellule' },
  { nom: 'Chef de Projet', description: 'Pilote un projet' },
  { nom: 'Ingénieur Électricien', description: 'Ingénierie électrique' },
  { nom: 'Ingénieur Informatique', description: 'Ingénierie informatique' },
  { nom: 'Technicien Supérieur', description: 'Technicien de niveau supérieur' },
  { nom: 'Technicien', description: 'Technicien' },
  { nom: 'Comptable', description: 'Tenue de la comptabilité' },
  { nom: 'Magasinier', description: 'Gestion des stocks du magasin' },
  { nom: 'Chargé d\'Études', description: 'Études techniques' },
  { nom: 'Chargé de Projets', description: 'Suivi des projets' },
  { nom: 'Assistant de Direction', description: 'Assistance à la direction' },
  { nom: 'Secrétaire', description: 'Secrétariat' },
  { nom: 'Chauffeur', description: 'Conduite des véhicules de service' },
  { nom: 'Gardien', description: 'Gardiennage des installations' }
];

const LOCALISATIONS = [
  { nom: 'Magasin Central', adresse: 'Avenue de la Révolution', ville: 'Ouagadougou', pays: 'Burkina Faso', service: 'Magasin Central', unite: 'DDM-SMC', description: 'Magasin principal de stockage des équipements' },
  { nom: 'Magasin Régional Ouest', adresse: 'Boulevard de la Nation', ville: 'Bobo-Dioulasso', pays: 'Burkina Faso', service: 'Distribution', unite: 'DRL', description: 'Stock régional de l\'Ouest' },
  { nom: 'Magasin Régional Nord', adresse: 'Avenue de l\'Indépendance', ville: 'Ouahigouya', pays: 'Burkina Faso', service: 'Distribution', unite: 'DRN', description: 'Stock régional du Nord' },
  { nom: 'Magasin Régional Centre-Ouest', adresse: 'Rue du Progrès', ville: 'Koudougou', pays: 'Burkina Faso', service: 'Distribution', description: 'Stock régional du Centre-Ouest' },
  { nom: 'Magasin Régional Est', adresse: 'Avenue de la Koulpélogo', ville: 'Fada N\'Gourma', pays: 'Burkina Faso', service: 'Distribution', description: 'Stock régional de l\'Est' },
  { nom: 'Magasin Régional Cascades', adresse: 'Rue de la Comoé', ville: 'Banfora', pays: 'Burkina Faso', service: 'Distribution', description: 'Stock régional des Cascades' },
  { nom: 'Dépôt Kaya', adresse: 'Route de Dori', ville: 'Kaya', pays: 'Burkina Faso', service: 'Distribution', description: 'Dépôt de proximité de Kaya' },
  { nom: 'Magasin Projet Mouhoun', adresse: 'Avenue de la Boucle', ville: 'Dédougou', pays: 'Burkina Faso', service: 'Projet', unite: 'DPE-CEP', description: 'Stock dédié au projet du Mouhoun' }
];

const TYPES = [
  { nom: 'Ordinateur portable' },
  { nom: 'Ordinateur de bureau' },
  { nom: 'Unité centrale' },
  { nom: 'Écran' },
  { nom: 'Serveur' },
  { nom: 'Imprimante multifonction' },
  { nom: 'Photocopieur' },
  { nom: 'Scanner' },
  { nom: 'Vidéoprojecteur' },
  { nom: 'Onduleur' },
  { nom: 'Routeur' },
  { nom: 'Switch' },
  { nom: 'Téléphone IP' },
  { nom: 'Groupe électrogène' },
  { nom: 'Climatiseur' },
  { nom: 'Transformateur' },
  { nom: 'Compteur électrique' }
];

const MARQUES = [
  { nom: 'HP', type: 'Informatique', description: 'Hewlett-Packard' },
  { nom: 'Dell', type: 'Informatique', description: 'Dell Technologies' },
  { nom: 'Lenovo', type: 'Informatique', description: 'Lenovo Group' },
  { nom: 'Asus', type: 'Informatique', description: 'ASUSTeK' },
  { nom: 'Apple', type: 'Informatique', description: 'Apple Inc.' },
  { nom: 'Canon', type: 'Impression', description: 'Canon Inc.' },
  { nom: 'Epson', type: 'Impression', description: 'Seiko Epson' },
  { nom: 'Brother', type: 'Impression', description: 'Brother Industries' },
  { nom: 'Xerox', type: 'Impression', description: 'Xerox Corporation' },
  { nom: 'Cisco', type: 'Réseau', description: 'Cisco Systems' },
  { nom: 'Huawei', type: 'Réseau', description: 'Huawei Technologies' },
  { nom: 'APC', type: 'Alimentation', description: 'American Power Conversion' },
  { nom: 'Schneider Electric', type: 'Électrique', description: 'Matériel électrique' },
  { nom: 'Cummins', type: 'Énergie', description: 'Groupes électrogènes' },
  { nom: 'Mitsubishi', type: 'Climatisation', description: 'Mitsubishi Electric' }
];

const ETATS = [
  { libelle: 'Neuf', couleur: '#16a34a', description: 'Jamais utilisé' },
  { libelle: 'Bon état', couleur: '#22c55e', description: 'Fonctionnel en bon état' },
  { libelle: 'Usagé', couleur: '#eab308', description: 'Usé mais fonctionnel' },
  { libelle: 'À réparer', couleur: '#f97316', description: 'Nécessite une réparation' },
  { libelle: 'En panne', couleur: '#ef4444', description: 'Hors service' },
  { libelle: 'En maintenance', couleur: '#f59e0b', description: 'En atelier de maintenance' },
  { libelle: 'Réformé', couleur: '#6b7280', description: 'Retiré du parc actif' },
  { libelle: 'Endommagé', couleur: '#dc2626', description: 'Dégradé de manière irréversible' }
];

const PROJETS = [
  { nom: 'Électrification Rurale de la Boucle du Mouhoun', statut: 'en_cours', debut: -180, fin: 10, budget: 2500000000, unite: 'DPE-CEP', description: 'Électrification de 25 villages de la Boucle du Mouhoun' },
  { nom: 'Extension du Réseau de Ouagadougou', statut: 'en_cours', debut: -400, fin: -5, budget: 4800000000, unite: 'DDM', description: 'Extension du réseau moyenne tension de Ouagadougou' },
  { nom: 'Renforcement du Réseau de Bobo-Dioulasso', statut: 'en_cours', debut: -120, fin: 45, budget: 1900000000, unite: 'DRL', description: 'Renforcement des postes de Bobo-Dioulasso' },
  { nom: 'Projet Solaire de Ziniaré', statut: 'en_cours', debut: -90, fin: 20, budget: 3000000000, unite: 'DPE', description: 'Centrale solaire photovoltaïque de 5 MWp à Ziniaré' },
  { nom: 'Interconnexion Burkina-Ghana (500 kV)', statut: 'en_cours', debut: -300, fin: 15, budget: 15000000000, unite: 'DPE', description: 'Ligne d\'interconnexion électrique 500 kV' },
  { nom: 'Modernisation du Centre de Contrôle du Réseau', statut: 'en_cours', debut: -60, fin: 60, budget: 1200000000, unite: 'DIT', description: 'Modernisation du SCADA et du centre de conduite' },
  { nom: 'Projet d\'Électrification de Koudougou', statut: 'termine', debut: -700, fin: -300, budget: 800000000, unite: 'DDM', description: 'Électrification de la ville de Koudougou' },
  { nom: 'Projet d\'Électrification Rurale de Kaya', statut: 'suspendu', debut: -500, fin: -90, budget: 1100000000, unite: 'DDM', description: 'Électrification rurale autour de Kaya' },
  { nom: 'Projet d\'Études du Réseau de Dédougou', statut: 'annule', debut: -600, fin: -200, budget: 150000000, unite: 'DPE-CEP', description: 'Études de faisabilité du réseau de Dédougou' },
  { nom: 'Projet Efficacité Énergétique et LED', statut: 'en_cours', debut: -30, fin: 5, budget: 400000000, unite: 'DPE', description: 'Remplacement de l\'éclairage public par des LED' }
];

const AGENTS = [
  { matricule: 'SON-2021-0001', nom: 'Ouédraogo', prenom: 'Awa', naissance: '1988-03-14', tel: '+226 70 12 34 56', email: 'awa.ouedraogo@sonabel.bf', fonction: 'Ingénieur Informatique', unite: 'DIT', projet: 'Modernisation du Centre de Contrôle du Réseau' },
  { matricule: 'SON-2019-0012', nom: 'Sawadogo', prenom: 'Boukary', naissance: '1985-07-22', tel: '+226 76 45 12 89', email: 'boukary.sawadogo@sonabel.bf', fonction: 'Technicien Supérieur', unite: 'DDM-SM', projet: null },
  { matricule: 'SON-2018-0045', nom: 'Compaoré', prenom: 'Mariam', naissance: '1990-11-05', tel: '+226 66 78 90 12', email: 'mariam.compaore@sonabel.bf', fonction: 'Comptable', unite: 'DAF', projet: null },
  { matricule: 'SON-2022-0007', nom: 'Traoré', prenom: 'Idrissa', naissance: '1992-01-30', tel: '+226 70 23 45 67', email: 'idrissa.traore@sonabel.bf', fonction: 'Ingénieur Électricien', unite: 'DPE-CEP', projet: 'Électrification Rurale de la Boucle du Mouhoun' },
  { matricule: 'SON-2020-0033', nom: 'Kaboré', prenom: 'Fatimata', naissance: '1987-05-18', tel: '+226 76 56 78 90', email: 'fatimata.kabore@sonabel.bf', fonction: 'Chef de Cellule', unite: 'DCC-CE', projet: 'Extension du Réseau de Ouagadougou' },
  { matricule: 'SON-2017-0021', nom: 'Zongo', prenom: 'Salif', naissance: '1983-09-09', tel: '+226 66 34 56 78', email: 'salif.zongo@sonabel.bf', fonction: 'Technicien', unite: 'DDM-SM', projet: null },
  { matricule: 'SON-2023-0009', nom: 'Sanou', prenom: 'Aïcha', naissance: '1996-12-01', tel: '+226 70 89 01 23', email: 'aicha.sanou@sonabel.bf', fonction: 'Secrétaire', unite: 'DAGE', projet: null },
  { matricule: 'SON-2016-0018', nom: 'Bationo', prenom: 'Adama', naissance: '1981-04-25', tel: '+226 76 12 34 45', email: 'adama.bationo@sonabel.bf', fonction: 'Ingénieur Électricien', unite: 'DRL', projet: 'Renforcement du Réseau de Bobo-Dioulasso' },
  { matricule: 'SON-2021-0024', nom: 'Nikiéma', prenom: 'Rasmata', naissance: '1991-08-16', tel: '+226 66 45 67 89', email: 'rasmata.nikierna@sonabel.bf', fonction: 'Assistant de Direction', unite: 'DRH', projet: null },
  { matricule: 'SON-2022-0013', nom: 'Oubda', prenom: 'Boubacar', naissance: '1989-02-11', tel: '+226 70 67 89 01', email: 'boubacar.oubda@sonabel.bf', fonction: 'Magasinier', unite: 'DDM-SMC', projet: null },
  { matricule: 'SON-2019-0056', nom: 'Ilboudo', prenom: 'Hélène', naissance: '1986-06-27', tel: '+226 76 78 90 12', email: 'helene.ilboudo@sonabel.bf', fonction: 'Chargé d\'Études', unite: 'DPE', projet: 'Projet Solaire de Ziniaré' },
  { matricule: 'SON-2020-0078', nom: 'Kafando', prenom: 'Seydou', naissance: '1984-10-03', tel: '+226 66 89 01 23', email: 'seydou.kafando@sonabel.bf', fonction: 'Chef de Service', unite: 'DIT-SINF', projet: 'Modernisation du Centre de Contrôle du Réseau' },
  { matricule: 'SON-2023-0017', nom: 'Rouamba', prenom: 'Salamata', naissance: '1994-03-19', tel: '+226 70 90 12 34', email: 'salamata.rouamba@sonabel.bf', fonction: 'Comptable', unite: 'DAF', projet: null },
  { matricule: 'SON-2015-0034', nom: 'Dabiré', prenom: 'Moussa', naissance: '1978-01-08', tel: '+226 76 01 23 45', email: 'moussa.dabire@sonabel.bf', fonction: 'Directeur', unite: 'DRL', projet: null },
  { matricule: 'SON-2022-0036', nom: 'Zabsonré', prenom: 'Clarisse', naissance: '1993-09-21', tel: '+226 66 23 45 67', email: 'clarisse.zabsonre@sonabel.bf', fonction: 'Technicien Supérieur', unite: 'DIT-SR', projet: null },
  { matricule: 'SON-2018-0092', nom: 'Poda', prenom: 'Abdoulaye', naissance: '1982-12-30', tel: '+226 70 34 56 78', email: 'abdoulaye.poda@sonabel.bf', fonction: 'Chauffeur', unite: 'DAGE', projet: null },
  { matricule: 'SON-2021-0051', nom: 'Barry', prenom: 'Korotoumou', naissance: '1989-04-07', tel: '+226 76 56 78 90', email: 'korotoumou.barry@sonabel.bf', fonction: 'Ingénieur Électricien', unite: 'DRN', projet: null },
  { matricule: 'SON-2020-0064', nom: 'Kambou', prenom: 'Lassané', naissance: '1985-07-29', tel: '+226 66 67 89 01', email: 'lassane.kambou@sonabel.bf', fonction: 'Chef de Division', unite: 'DIT-DIV', projet: 'Modernisation du Centre de Contrôle du Réseau' },
  { matricule: 'SON-2024-0002', nom: 'Sawadogo', prenom: 'Bintou', naissance: '1997-05-13', tel: '+226 70 11 22 33', email: 'bintou.sawadogo@sonabel.bf', fonction: 'Ingénieur Informatique', unite: 'DIT', projet: 'Extension du Réseau de Ouagadougou' },
  { matricule: 'SON-2023-0048', nom: 'Somé', prenom: 'Wendpanga', naissance: '1995-10-26', tel: '+226 76 44 55 66', email: 'wendpanga.some@sonabel.bf', fonction: 'Technicien', unite: 'DRN', projet: null },
  { matricule: 'SON-2019-0071', nom: 'Coulibaly', prenom: 'Ibrahim', naissance: '1986-02-17', tel: '+226 66 77 88 99', email: 'ibrahim.coulibaly@sonabel.bf', fonction: 'Chargé de Projets', unite: 'DPE-CEP', projet: 'Interconnexion Burkina-Ghana (500 kV)' },
  { matricule: 'SON-2022-0089', nom: 'Zoromé', prenom: 'Nadège', naissance: '1990-06-04', tel: '+226 70 55 66 77', email: 'nadege.zorome@sonabel.bf', fonction: 'Gardien', unite: 'DAGE', projet: null }
];

const MATERIELS = [
  { libelle: 'Ordinateur portable HP ProBook 450', sn: 'SN-HP-0001', acquisition: -100, valeur: 950000, type: 'Ordinateur portable', etat: 'Neuf', localisation: 'Magasin Central', marque: 'HP', projet: null, unite: 'DIT', description: 'Portable 8 Go RAM, 256 Go SSD, pour le service informatique' },
  { libelle: 'Ordinateur portable Dell Latitude 5540', sn: 'SN-DEL-0002', acquisition: -120, valeur: 980000, type: 'Ordinateur portable', etat: 'Bon état', localisation: null, marque: 'Dell', projet: null, unite: 'DIT', description: null },
  { libelle: 'Ordinateur de bureau Lenovo ThinkCentre', sn: 'SN-LEN-0003', acquisition: -250, valeur: 520000, type: 'Ordinateur de bureau', etat: 'Bon état', localisation: null, marque: 'Lenovo', projet: null, unite: 'DAF', description: null },
  { libelle: 'Serveur Dell PowerEdge R740', sn: 'SN-DEL-0004', acquisition: -365, valeur: 4500000, type: 'Serveur', etat: 'Bon état', localisation: null, marque: 'Dell', projet: null, unite: 'DIT', description: 'Serveur de base de données principal' },
  { libelle: 'Imprimante multifonction Canon iR2425', sn: 'SN-CAN-0005', acquisition: -500, valeur: 850000, type: 'Imprimante multifonction', etat: 'Usagé', localisation: null, marque: 'Canon', projet: null, unite: 'DAGE', description: null },
  { libelle: 'Photocopieur Xerox WorkCentre 7830', sn: 'SN-XRX-0006', acquisition: -600, valeur: 2300000, type: 'Photocopieur', etat: 'Usagé', localisation: null, marque: 'Xerox', projet: null, unite: 'DAGE', description: null },
  { libelle: 'Vidéoprojecteur Epson EB-X41', sn: 'SN-EPS-0007', acquisition: -300, valeur: 350000, type: 'Vidéoprojecteur', etat: 'Bon état', localisation: null, marque: 'Epson', projet: null, unite: 'DRL', description: null },
  { libelle: 'Onduleur APC Smart-UPS 2200', sn: 'SN-APC-0008', acquisition: -400, valeur: 620000, type: 'Onduleur', etat: 'Bon état', localisation: null, marque: 'APC', projet: null, unite: 'DIT', description: null },
  { libelle: 'Routeur Cisco ISR 4331', sn: 'SN-CIS-0009', acquisition: -450, valeur: 3100000, type: 'Routeur', etat: 'Bon état', localisation: null, marque: 'Cisco', projet: null, unite: 'DIT-SR', description: 'Routeur principal du réseau étendu' },
  { libelle: 'Switch Cisco Catalyst 2960-X', sn: 'SN-CIS-0010', acquisition: -550, valeur: 890000, type: 'Switch', etat: 'À réparer', localisation: null, marque: 'Cisco', projet: null, unite: 'DIT-SR', description: 'Switch du bâtiment administratif' },
  { libelle: 'Groupe électrogène Cummins 250 kVA', sn: 'SN-CUM-0011', acquisition: -800, valeur: 18000000, type: 'Groupe électrogène', etat: 'En panne', localisation: 'Magasin Central', marque: 'Cummins', projet: null, unite: 'DDM-SMC', description: 'Groupe de secours du poste central' },
  { libelle: 'Climatiseur Mitsubishi SRK 35', sn: 'SN-MIT-0012', acquisition: -700, valeur: 420000, type: 'Climatiseur', etat: 'En maintenance', localisation: null, marque: 'Mitsubishi', projet: null, unite: 'DDM-SM', description: null },
  { libelle: 'Transformateur 160 kVA', sn: 'SN-SCH-0013', acquisition: -60, valeur: 3500000, type: 'Transformateur', etat: 'Neuf', localisation: 'Magasin Central', marque: 'Schneider Electric', projet: 'Électrification Rurale de la Boucle du Mouhoun', unite: 'DDM-SMC', description: 'Transformateur pour le projet Mouhoun' },
  { libelle: 'Compteur électrique monophasé', sn: 'SN-SCH-0014', acquisition: -45, valeur: 85000, type: 'Compteur électrique', etat: 'Neuf', localisation: 'Magasin Régional Ouest', marque: 'Schneider Electric', projet: null, unite: 'DRL', description: null },
  { libelle: 'Ordinateur portable Lenovo ThinkPad T14', sn: 'SN-LEN-0015', acquisition: -200, valeur: 1150000, type: 'Ordinateur portable', etat: 'Bon état', localisation: null, marque: 'Lenovo', projet: null, unite: 'DIT', description: null },
  { libelle: 'Onduleur APC Back-UPS 650', sn: 'SN-APC-0016', acquisition: -350, valeur: 115000, type: 'Onduleur', etat: 'Usagé', localisation: null, marque: 'APC', projet: null, unite: 'DRL', description: null },
  { libelle: 'Imprimante Brother HL-L2350DW', sn: 'SN-BRO-0017', acquisition: -400, valeur: 130000, type: 'Imprimante multifonction', etat: 'En panne', localisation: null, marque: 'Brother', projet: null, unite: 'DCC', description: null },
  { libelle: 'Scanner Canon CanoScan LiDE', sn: 'SN-CAN-0018', acquisition: -450, valeur: 145000, type: 'Scanner', etat: 'Bon état', localisation: null, marque: 'Canon', projet: null, unite: 'DAF', description: null },
  { libelle: 'Téléphone IP Cisco 8851', sn: 'SN-CIS-0019', acquisition: -80, valeur: 320000, type: 'Téléphone IP', etat: 'Neuf', localisation: null, marque: 'Cisco', projet: null, unite: 'DIT-SR', description: null },
  { libelle: 'Unité centrale HP ProDesk 400', sn: 'SN-HP-0020', acquisition: -900, valeur: 380000, type: 'Unité centrale', etat: 'Réformé', localisation: 'Magasin Central', marque: 'HP', projet: null, unite: 'DDM-SMC', description: 'Retiré du parc actif' },
  { libelle: 'Écran Dell 24 pouces', sn: 'SN-DEL-0021', acquisition: -900, valeur: 165000, type: 'Écran', etat: 'Réformé', localisation: 'Magasin Central', marque: 'Dell', projet: null, unite: 'DDM-SMC', description: null },
  { libelle: 'Ordinateur portable Asus VivoBook 15', sn: 'SN-ASU-0022', acquisition: -150, valeur: 890000, type: 'Ordinateur portable', etat: 'Bon état', localisation: null, marque: 'Asus', projet: null, unite: 'DRN', description: null },
  { libelle: 'Routeur Huawei AR6140', sn: 'SN-HUA-0023', acquisition: -320, valeur: 2450000, type: 'Routeur', etat: 'À réparer', localisation: null, marque: 'Huawei', projet: null, unite: 'DIT-SR', description: 'Routeur de secours' },
  { libelle: 'Groupe électrogène Cummins 100 kVA', sn: 'SN-CUM-0024', acquisition: -650, valeur: 9800000, type: 'Groupe électrogène', etat: 'En maintenance', localisation: 'Magasin Régional Nord', marque: 'Cummins', projet: null, unite: 'DRN', description: null },
  { libelle: 'Imprimante multifonction Epson L5290', sn: 'SN-EPS-0025', acquisition: -30, valeur: 210000, type: 'Imprimante multifonction', etat: 'Neuf', localisation: null, marque: 'Epson', projet: null, unite: 'DCC-CE', description: null },
  { libelle: 'Serveur Huawei FusionServer 2288H', sn: 'SN-HUA-0026', acquisition: -280, valeur: 5200000, type: 'Serveur', etat: 'Bon état', localisation: null, marque: 'Huawei', projet: null, unite: 'DIT', description: 'Serveur de fichiers' }
];

const AFFECTATIONS = [
  { mat: 'SN-HP-0001', agent: 'SON-2021-0001', projet: 'Modernisation du Centre de Contrôle du Réseau', aff: -60, retour: 15, etatSortie: 'Bon état', statut: 'en_cours', commentaire: 'Affectation longue durée au service informatique' },
  { mat: 'SN-CIS-0009', agent: 'SON-2020-0078', projet: 'Modernisation du Centre de Contrôle du Réseau', aff: -45, retour: 20, etatSortie: 'Bon état', statut: 'en_cours', commentaire: null },
  { mat: 'SN-ASU-0022', agent: 'SON-2023-0048', projet: 'Extension du Réseau de Ouagadougou', aff: -30, retour: -10, etatSortie: 'Bon état', statut: 'en_cours', commentaire: null },
  { mat: 'SN-LEN-0015', agent: 'SON-2022-0036', projet: 'Modernisation du Centre de Contrôle du Réseau', aff: -20, retour: -2, etatSortie: 'Neuf', statut: 'en_cours', commentaire: 'Pour le déploiement du nouveau SCADA' },
  { mat: 'SN-DEL-0002', agent: 'SON-2018-0045', projet: null, aff: -90, retour: null, etatSortie: 'Bon état', statut: 'en_cours', commentaire: 'Sans date de retour définie' },
  { mat: 'SN-LEN-0003', agent: 'SON-2023-0009', projet: 'Extension du Réseau de Ouagadougou', aff: -120, retour: 30, etatSortie: 'Bon état', statut: 'en_cours', commentaire: null },
  { mat: 'SN-CAN-0005', agent: 'SON-2023-0017', projet: 'Extension du Réseau de Ouagadougou', aff: -50, retour: 10, etatSortie: 'Usagé', statut: 'en_cours', commentaire: null },
  { mat: 'SN-XRX-0006', agent: 'SON-2019-0056', projet: 'Projet Efficacité Énergétique et LED', aff: -25, retour: -5, etatSortie: 'Usagé', statut: 'en_cours', commentaire: null },
  { mat: 'SN-EPS-0007', agent: 'SON-2016-0018', projet: 'Renforcement du Réseau de Bobo-Dioulasso', aff: -200, retour: -160, retourEffectif: -160, etatSortie: 'Bon état', etatRetour: 'Bon état', destination: 'Magasin', commentaireRetour: 'Matériel restitué en bon état au magasin', statut: 'termine', commentaire: 'Réunion de clôture de la phase 1' },
  { mat: 'SN-APC-0008', agent: 'SON-2021-0001', projet: 'Modernisation du Centre de Contrôle du Réseau', aff: -40, retour: -20, retourEffectif: -20, etatSortie: 'Neuf', etatRetour: 'Bon état', destination: 'Autre projet', commentaireRetour: 'Onduleur rétrocédé au projet de modernisation', statut: 'termine', commentaire: null },
  { mat: 'SN-MIT-0012', agent: 'SON-2017-0021', projet: null, aff: -15, retour: null, etatSortie: 'En maintenance', statut: 'annule', commentaire: 'Affectation annulée avant sortie, matériel non disponible' },
  { mat: 'SN-EPS-0025', agent: 'SON-2024-0002', projet: 'Extension du Réseau de Ouagadougou', aff: -35, retour: 5, etatSortie: 'Neuf', statut: 'en_cours', commentaire: 'Impression des bordereaux de la clientèle', pv: 'PV-2026-0042.pdf' },
  { mat: 'SN-CIS-0010', agent: 'SON-2017-0021', projet: 'Électrification Rurale de la Boucle du Mouhoun', aff: -70, retour: 25, etatSortie: 'À réparer', statut: 'en_cours', commentaire: 'Sorti pour diagnostic sur le terrain' },
  { mat: 'SN-HUA-0026', agent: 'SON-2019-0071', projet: 'Interconnexion Burkina-Ghana (500 kV)', aff: -10, retour: 40, etatSortie: 'Bon état', statut: 'en_cours', commentaire: null }
];

const MULTI_AFFECTATIONS = [
  { agent: 'SON-2021-0001', projets: ['Modernisation du Centre de Contrôle du Réseau', 'Électrification Rurale de la Boucle du Mouhoun'] },
  { agent: 'SON-2022-0007', projets: ['Électrification Rurale de la Boucle du Mouhoun', 'Interconnexion Burkina-Ghana (500 kV)'] },
  { agent: 'SON-2020-0033', projets: ['Extension du Réseau de Ouagadougou', 'Renforcement du Réseau de Bobo-Dioulasso'] },
  { agent: 'SON-2016-0018', projets: ['Renforcement du Réseau de Bobo-Dioulasso', 'Projet d\'Électrification de Koudougou'] },
  { agent: 'SON-2020-0078', projets: ['Modernisation du Centre de Contrôle du Réseau'] },
  { agent: 'SON-2019-0071', projets: ['Interconnexion Burkina-Ghana (500 kV)', 'Électrification Rurale de la Boucle du Mouhoun', 'Projet Efficacité Énergétique et LED'] },
  { agent: 'SON-2015-0034', projets: ['Renforcement du Réseau de Bobo-Dioulasso'] },
  { agent: 'SON-2019-0056', projets: ['Projet Solaire de Ziniaré', 'Projet Efficacité Énergétique et LED'] }
];

const PVS = [
  { marche: 'N°2026-0041/MINEFID/DGB', objet: 'Fourniture et installation de 20 onduleurs APC', reception: -40, lieu: 'Ouagadougou', observations: 'Conforme au marché', projet: 'Électrification Rurale de la Boucle du Mouhoun', agent: 'SON-2022-0007', unite: 'DPE-CEP' },
  { marche: 'N°2025-0117/MINEFID/DGB', objet: 'Acquisition de 15 ordinateurs portables', reception: -80, lieu: 'Magasin Central', observations: 'Livraison complète', projet: 'Modernisation du Centre de Contrôle du Réseau', agent: 'SON-2020-0078', unite: 'DIT' },
  { marche: 'N°2026-0023/DGF/COM', objet: 'Fourniture de 2 groupes électrogènes 250 kVA', reception: -15, lieu: 'Bobo-Dioulasso', observations: 'Réserves sur le câblage électrique', projet: 'Renforcement du Réseau de Bobo-Dioulasso', agent: 'SON-2016-0018', unite: 'DRL' },
  { marche: 'N°2024-0156/MINEFID/DGB', objet: 'Fourniture de 500 compteurs monophasés', reception: -200, lieu: 'Ouagadougou', observations: null, projet: 'Extension du Réseau de Ouagadougou', agent: 'SON-2022-0007', unite: 'DDM' },
  { marche: 'N°2026-0058/DGF/COM', objet: 'Installation de panneaux solaires 5 MWp', reception: -10, lieu: 'Ziniaré', observations: 'Essais concluants', projet: 'Projet Solaire de Ziniaré', agent: 'SON-2019-0056', unite: 'DPE' },
  { marche: 'N°2023-0210/MINEFID/DGB', objet: 'Renouvellement du parc informatique', reception: -150, lieu: 'Ouagadougou', observations: null, projet: 'Projet d\'Électrification de Koudougou', agent: 'SON-2020-0078', unite: 'DIT' }
];

const HISTORIQUES = [
  { mat: 'SN-HP-0001', when: 1, type: 'Affectation', agent: 'SON-2021-0001', projet: 'Modernisation du Centre de Contrôle du Réseau', commentaire: 'Affectation de l\'ordinateur portable à Awa Ouédraogo', details: { action: 'affectation', materiel: 'HP ProBook 450', agent: 'Awa Ouédraogo', projet: 'Modernisation du Centre de Contrôle' } },
  { mat: 'SN-ASU-0022', when: 2, type: 'Affectation', agent: 'SON-2023-0048', projet: 'Extension du Réseau de Ouagadougou', commentaire: 'Sortie de l\'ordinateur portable Asus pour Wendpanga Somé', details: { action: 'affectation', materiel: 'Asus VivoBook 15', agent: 'Wendpanga Somé' } },
  { mat: 'SN-HUA-0026', when: 2, type: 'Affectation', agent: 'SON-2019-0071', projet: 'Interconnexion Burkina-Ghana (500 kV)', commentaire: 'Affectation du serveur Huawei à Ibrahim Coulibaly', details: { action: 'affectation', materiel: 'Huawei FusionServer', agent: 'Ibrahim Coulibaly' } },
  { mat: 'SN-EPS-0025', when: 1, type: 'Affectation', agent: 'SON-2024-0002', projet: 'Extension du Réseau de Ouagadougou', commentaire: 'Affectation de l\'imprimante Epson à Bintou Sawadogo', details: { action: 'affectation', materiel: 'Epson L5290', agent: 'Bintou Sawadogo', pv: 'PV-2026-0042.pdf' } },
  { mat: 'SN-CIS-0010', when: 4, type: 'Affectation', agent: 'SON-2017-0021', projet: 'Électrification Rurale de la Boucle du Mouhoun', commentaire: 'Sortie du switch Cisco pour diagnostic terrain', details: { action: 'affectation', materiel: 'Cisco Catalyst 2960-X', agent: 'Salif Zongo' } },
  { mat: 'SN-EPS-0007', when: 3, type: 'Retour', agent: 'SON-2016-0018', projet: 'Renforcement du Réseau de Bobo-Dioulasso', commentaire: 'Retour du vidéoprojecteur en bon état au magasin', details: { action: 'retour', materiel: 'Epson EB-X41', destination: 'Magasin' } },
  { mat: 'SN-APC-0008', when: 7, type: 'Retour', agent: 'SON-2021-0001', projet: 'Modernisation du Centre de Contrôle du Réseau', commentaire: 'Retour de l\'onduleur rétrocédé au projet de modernisation', details: { action: 'retour', materiel: 'APC Smart-UPS 2200', destination: 'Autre projet' } },
  { mat: 'SN-MIT-0012', when: 10, type: 'Suppression affectation', agent: 'SON-2017-0021', commentaire: 'Affectation du climatiseur annulée avant sortie', details: { action: 'suppression', materiel: 'Mitsubishi SRK 35' } },
  { mat: null, when: 0, type: 'agent', commentaire: 'Nouvel agent enregistré : Bintou Sawadogo', details: { action: 'creation', agent: 'Bintou Sawadogo' } },
  { mat: null, when: 8, type: 'agent', commentaire: 'Agent modifié : Adama Bationo (affecté au projet Renforcement Bobo)', details: { action: 'modification', agent: 'Adama Bationo' } },
  { mat: 'SN-EPS-0025', when: 1, type: 'materiel', commentaire: 'Nouveau matériel enregistré : Imprimante multifonction Epson L5290', details: { action: 'creation', materiel: 'Epson L5290' } },
  { mat: 'SN-HUA-0026', when: 9, type: 'materiel', commentaire: 'Matériel mis à jour : Serveur Huawei FusionServer 2288H', details: { action: 'modification', materiel: 'Huawei FusionServer' } },
  { mat: null, when: 5, type: 'projet', commentaire: 'Projet Efficacité Énergétique et LED créé', details: { action: 'creation', projet: 'Efficacité Énergétique et LED' } },
  { mat: null, when: 6, type: 'localisation', commentaire: 'Magasin Régional Cascades créé à Banfora', details: { action: 'creation', localisation: 'Magasin Régional Cascades' } }
];

async function main() {
  try {
    await sequelize.authenticate();
    console.log('Connexion DB OK');

    await truncateAll();
    console.log('Base nettoyée (15 tables)');

    const uniteIds = {};
    for (const u of UNITS) {
      const rec = await Unite.create({
        code: u.code, nom: u.nom, sigle: u.sigle,
        type_unite: u.type_unite, description: u.description,
        parent_id: u.parent ? uniteIds[u.parent] : null
      });
      uniteIds[u.code] = rec.id;
    }
    console.log(`Unites: ${Object.keys(uniteIds).length}`);

    const fonctionIds = {};
    for (const f of FONCTIONS) {
      const rec = await Fonction.create(f);
      fonctionIds[f.nom] = rec.id;
    }
    console.log(`Fonctions: ${Object.keys(fonctionIds).length}`);

    const locIds = {};
    for (const l of LOCALISATIONS) {
      const rec = await Localisation.create({
        nom: l.nom, adresse: l.adresse, ville: l.ville, pays: l.pays,
        service: l.service, description: l.description,
        unite_id: l.unite ? uniteIds[l.unite] : null
      });
      locIds[l.nom] = rec.id;
    }
    console.log(`Localisations: ${Object.keys(locIds).length}`);

    const typeIds = {};
    for (const t of TYPES) {
      const rec = await TypeMateriel.create(t);
      typeIds[t.nom] = rec.id;
    }
    console.log(`Types materiel: ${Object.keys(typeIds).length}`);

    const marqueIds = {};
    for (const m of MARQUES) {
      const rec = await Marque.create(m);
      marqueIds[m.nom] = rec.id;
    }
    console.log(`Marques: ${Object.keys(marqueIds).length}`);

    const etatIds = {};
    for (const e of ETATS) {
      const rec = await EtatMateriel.create(e);
      etatIds[e.libelle] = rec.id;
    }
    console.log(`Etats materiel: ${Object.keys(etatIds).length}`);

    const projetIds = {};
    const projetList = [];
    for (const p of PROJETS) {
      const rec = await Projet.create({
        nom: p.nom, description: p.description,
        date_debut: dateOnly(p.debut), date_fin: dateOnly(p.fin),
        statut: p.statut, budget: p.budget,
        unite_id: uniteIds[p.unite]
      });
      projetIds[p.nom] = rec.id;
      projetList.push(rec);
    }
    console.log(`Projets: ${projetList.length}`);

    const agentIds = {};
    const agentList = [];
    for (const a of AGENTS) {
      const rec = await Agent.create({
        matricule: a.matricule, nom: a.nom, prenom: a.prenom,
        date_naissance: a.naissance, telephone: a.tel, email: a.email,
        fonction_id: fonctionIds[a.fonction],
        unite_id: uniteIds[a.unite],
        projet_id: a.projet ? projetIds[a.projet] : null
      });
      agentIds[a.matricule] = rec.id;
      agentList.push(rec);
    }
    console.log(`Agents: ${agentList.length}`);

    for (const ma of MULTI_AFFECTATIONS) {
      for (const p of ma.projets) {
        await AffectationAgent.create({
          agent_id: agentIds[ma.agent],
          projet_id: projetIds[p],
          date_debut: dateOnly(-60),
          date_fin: dateOnly(60)
        });
      }
    }
    console.log('AffectationAgent (multi-projets) insérés');

    const matIds = {};
    const matList = [];
    for (const m of MATERIELS) {
      const rec = await Materiel.create({
        libelle: m.libelle, numero_serie: m.sn,
        date_acquisition: dateOnly(m.acquisition), valeur: m.valeur,
        description: m.description,
        type_id: typeIds[m.type],
        etat_id: etatIds[m.etat],
        localisation_id: m.localisation ? locIds[m.localisation] : null,
        id_projet: m.projet ? projetIds[m.projet] : null,
        marque_id: marqueIds[m.marque],
        unite_id: uniteIds[m.unite]
      });
      matIds[m.sn] = rec.id;
      matList.push(rec);
    }
    console.log(`Materiels: ${matList.length}`);

    for (const a of AFFECTATIONS) {
      const aff = {
        materiel_id: matIds[a.mat],
        agent_id: agentIds[a.agent],
        projet_id: a.projet ? projetIds[a.projet] : null,
        date_affectation: dateOnly(a.aff),
        date_retour: a.retour !== null ? dateOnly(a.retour) : null,
        date_retour_effective: a.retourEffectif ? dateOnly(a.retourEffectif) : null,
        etat_sortie: etatIds[a.etatSortie],
        etat_retour: a.etatRetour ? etatIds[a.etatRetour] : null,
        destination_retour: a.destination || null,
        commentaire_retour: a.commentaireRetour || null,
        statut: a.statut,
        commentaire: a.commentaire || null,
        pv_reception: a.pv || null,
        created_by: 'seed'
      };
      const rec = await Affectation.create(aff);
      if (rec.unite_id === undefined || rec.unite_id === null) {
        const mat = matList.find((x) => x.id === matIds[a.mat]);
        if (mat && mat.unite_id) await rec.update({ unite_id: mat.unite_id });
      }
    }
    console.log(`Affectations: ${AFFECTATIONS.length}`);

    for (const pv of PVS) {
      await PvReception.create({
        numero_marche: pv.marche, objet: pv.objet,
        date_reception: dateOnly(pv.reception), lieu: pv.lieu,
        observations: pv.observations,
        projet_id: projetIds[pv.projet],
        agent_id: agentIds[pv.agent],
        agent_nom: AGENTS.find((a) => a.matricule === pv.agent).nom,
        projet_nom: pv.projet,
        unite_id: uniteIds[pv.unite]
      });
    }
    console.log(`PV de reception: ${PVS.length}`);

    for (const h of HISTORIQUES) {
      await Historique.create({
        materiel_id: h.mat ? matIds[h.mat] : null,
        date_mouvement: ago(h.when),
        type_mouvement: h.type,
        ancien_agent_id: h.type === 'Retour' && h.agent ? agentIds[h.agent] : null,
        nouvel_agent_id: (h.type === 'Affectation' && h.agent) ? agentIds[h.agent] : null,
        ancien_projet_id: (h.type === 'Retour' && h.projet) ? projetIds[h.projet] : null,
        nouvel_projet_id: (h.type === 'Affectation' && h.projet) ? projetIds[h.projet] : null,
        commentaire: h.commentaire,
        details: h.details,
        created_by: 'seed'
      });
    }
    console.log(`Historiques: ${HISTORIQUES.length}`);

    const adminPwd = await bcrypt.hash('admin', 10);
    const testPwd = await bcrypt.hash('test', 10);
    const managerPwd = await bcrypt.hash('manager', 10);
    const userPwd = await bcrypt.hash('mariam', 10);

    await User.bulkCreate([
      { username: 'admin', password: adminPwd, email: 'admin@sonabel.bf', role: 'admin', nom: 'ADMIN', prenom: 'System', actif: true },
      { username: 'test', password: testPwd, email: 'test@sonabel.bf', role: 'user', nom: 'TEST', prenom: 'User', actif: true },
      { username: 'manager', password: managerPwd, email: 'a.ouedraogo@sonabel.bf', role: 'manager', nom: 'Ouédraogo', prenom: 'Awa', actif: true, unite_id: uniteIds['DIT'] },
      { username: 'mariam', password: userPwd, email: 'm.compaore@sonabel.bf', role: 'user', nom: 'Compaoré', prenom: 'Mariam', actif: false, unite_id: uniteIds['DAF'] }
    ]);
    console.log('Utilisateurs: admin/admin, test/test, manager/manager, mariam/mariam');

    const counts = {};
    for (const [name, model] of [['Users', User], ['Unites', Unite], ['Fonctions', Fonction], ['Localisations', Localisation], ['TypesMateriel', TypeMateriel], ['Marques', Marque], ['EtatsMateriel', EtatMateriel], ['Projets', Projet], ['Agents', Agent], ['Materiels', Materiel], ['Affectations', Affectation], ['PVReception', PvReception], ['Historique', Historique]]) {
      counts[name] = await model.count();
    }
    console.log('TOTAUX:', JSON.stringify(counts));
    console.log('Seed terminé avec succès');
  } catch (error) {
    console.error('Erreur seed:', error);
  } finally {
    await sequelize.close();
    process.exit();
  }
}

main();
