/**
 * Construction des filtres de recherche sur le parc matériel.
 *
 * Utilisé par la liste des matériels, l'export et le tableau de bord afin
 * que les mêmes règles de périmètre s'appliquent partout.
 */
const { Op } = require('sequelize');
const {
  Affectation,
  Agent,
  Unite,
  Projet,
  Localisation,
  TypeMateriel,
  Marque,
  EtatMateriel,
} = require('../models');
const { STATUT_MATERIEL } = require('../config/constants');
const { unitesFiltrees, projetFiltre } = require('./perimetre');
const input = require('../utils/input');

/**
 * Inclusion de l'affectation en cours, qui donne la position du matériel.
 * @param {boolean} avecDetails false : jointure seule, sans colonne sélectionnée
 *   (indispensable dans les requêtes de regroupement et de somme).
 */
const includeAffectationEnCours = (avecDetails = true) => ({
  model: Affectation,
  as: 'affectationEnCours',
  required: false,
  attributes: avecDetails
    ? ['id', 'agent_id', 'unite_id', 'projet_id', 'localisation_id', 'date_affectation', 'date_retour']
    : [],
  include: avecDetails
    ? [
        { model: Agent, as: 'agent', attributes: ['id', 'matricule', 'nom', 'prenom'] },
        { model: Unite, as: 'unite', attributes: ['id', 'nom', 'sigle'] },
        { model: Projet, as: 'projet', attributes: ['id', 'nom'] },
        { model: Localisation, as: 'localisation', attributes: ['id', 'nom'] },
      ]
    : [],
});

/** Inclusions standard d'une ligne d'inventaire. */
const includesListe = () => [
  { model: TypeMateriel, as: 'type', attributes: ['id', 'nom'] },
  { model: Marque, as: 'marque', attributes: ['id', 'nom'] },
  { model: EtatMateriel, as: 'etat', attributes: ['id', 'libelle', 'couleur'] },
  { model: Localisation, as: 'localisation', attributes: ['id', 'nom', 'ville'] },
  { model: Unite, as: 'unite', attributes: ['id', 'nom', 'sigle'] },
  { model: Projet, as: 'projet', attributes: ['id', 'nom'] },
  includeAffectationEnCours(true),
];

/**
 * Conditions de recherche à partir des paramètres de la requête et du
 * périmètre de l'utilisateur. Les conditions portant sur l'affectation en
 * cours utilisent la syntaxe `$affectationEnCours.colonne$`, ce qui impose
 * d'inclure cette association et d'utiliser `subQuery: false`.
 * @returns {Promise<object>} Clause `where` Sequelize
 */
async function conditionsMateriel(req) {
  const q = req.query;
  const conditions = [];

  if (q.q) {
    const motif = input.likePattern(q.q);
    conditions.push({
      [Op.or]: [
        { libelle: { [Op.like]: motif } },
        { numero_serie: { [Op.like]: motif } },
        { code_inventaire: { [Op.like]: motif } },
        { modele: { [Op.like]: motif } },
      ],
    });
  }

  const statut = input.oneOf(q.statut, Object.values(STATUT_MATERIEL));
  if (statut) conditions.push({ statut });

  ['type_id', 'marque_id', 'etat_id', 'localisation_id'].forEach((champ) => {
    const valeur = input.id(q[champ]);
    if (valeur) conditions.push({ [champ]: valeur });
  });

  // Détenteur actuel
  const agentId = input.id(q.agent_id);
  if (agentId) conditions.push({ '$affectationEnCours.agent_id$': agentId });

  // Unité : propriétaire du matériel ou service qui le détient actuellement
  const unites = await unitesFiltrees(req);
  if (unites) {
    conditions.push({
      [Op.or]: [{ unite_id: unites }, { '$affectationEnCours.unite_id$': unites }],
    });
  }

  // Projet : projet d'acquisition ou projet d'affectation actuel
  const projetId = projetFiltre(req);
  if (projetId) {
    conditions.push({
      [Op.or]: [{ projet_id: projetId }, { '$affectationEnCours.projet_id$': projetId }],
    });
  }

  // Garantie arrivant à expiration dans les N jours
  const garantie = Number.parseInt(q.garantie_jours, 10);
  if (garantie > 0) {
    const limite = new Date(Date.now() + garantie * 86400000).toISOString().slice(0, 10);
    conditions.push({ date_fin_garantie: { [Op.between]: [input.today(), limite] } });
  }

  return conditions.length > 0 ? { [Op.and]: conditions } : {};
}

module.exports = { conditionsMateriel, includesListe, includeAffectationEnCours };
