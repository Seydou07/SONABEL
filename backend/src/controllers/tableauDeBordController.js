/**
 * Tableau de bord : indicateurs clés, répartitions et points d'attention,
 * calculés dans le périmètre de l'utilisateur connecté.
 */
const { Op } = require('sequelize');
const {
  sequelize,
  Materiel,
  Affectation,
  Agent,
  Projet,
  Journal,
  TypeMateriel,
  Unite,
} = require('../models');
const { STATUT_MATERIEL, STATUT_AFFECTATION, STATUT_PROJET } = require('../config/constants');
const { asyncHandler } = require('../utils/errors');
const { unitesFiltrees, projetFiltre } = require('../services/perimetre');
const { conditionsMateriel, includeAffectationEnCours } = require('../services/filtresMateriel');
const input = require('../utils/input');

/** Nombre de jours avant échéance déclenchant une alerte. */
const HORIZON_ALERTE_JOURS = 30;

const dansNJours = (jours) => new Date(Date.now() + jours * 86400000).toISOString().slice(0, 10);

/** GET /api/tableau-de-bord */
exports.indicateurs = asyncHandler(async (req, res) => {
  const aujourdHui = input.today();
  const horizon = dansNJours(HORIZON_ALERTE_JOURS);

  // Périmètre : on réutilise les filtres matériels (unité, projet) sans les filtres de saisie.
  const reqPerimetre = { ...req, query: { unite_id: req.query.unite_id, projet_id: req.query.projet_id } };
  const whereMateriel = await conditionsMateriel(reqPerimetre);
  const unites = await unitesFiltrees(reqPerimetre);
  const projetId = projetFiltre(reqPerimetre);

  const baseMateriel = { where: whereMateriel, include: [includeAffectationEnCours(false)], subQuery: false };

  const whereAffectation = { statut: STATUT_AFFECTATION.EN_COURS };
  if (unites) whereAffectation.unite_id = unites;
  if (projetId) whereAffectation.projet_id = projetId;

  const whereAgent = { actif: true };
  if (unites) whereAgent.unite_id = unites;

  const whereProjet = {};
  if (unites) whereProjet.unite_id = unites;
  if (projetId) whereProjet.id = projetId;

  const includeAffectationDetail = [
    {
      model: Materiel,
      as: 'materiel',
      attributes: ['id', 'code_inventaire', 'libelle'],
    },
    { model: Agent, as: 'agent', attributes: ['id', 'nom', 'prenom', 'matricule'] },
    { model: Unite, as: 'unite', attributes: ['id', 'sigle', 'nom'] },
  ];

  const [
    parStatut,
    valeurParc,
    parType,
    parUnite,
    agentsActifs,
    projetsEnCours,
    retards,
    nbRetards,
    projetsEcheance,
    projetsClosAvecMateriel,
    garanties,
    activite,
  ] = await Promise.all([
    Materiel.findAll({
      ...baseMateriel,
      attributes: ['statut', [sequelize.fn('COUNT', sequelize.col('Materiel.id')), 'total']],
      group: ['Materiel.statut'],
      raw: true,
    }),
    Materiel.findAll({
      ...baseMateriel,
      where: { [Op.and]: [whereMateriel, { statut: { [Op.ne]: STATUT_MATERIEL.REFORME } }] },
      attributes: [[sequelize.fn('SUM', sequelize.col('Materiel.valeur')), 'total']],
      raw: true,
    }),
    Materiel.findAll({
      ...baseMateriel,
      include: [...baseMateriel.include, { model: TypeMateriel, as: 'type', attributes: [] }],
      attributes: [
        [sequelize.col('type.nom'), 'libelle'],
        [sequelize.fn('COUNT', sequelize.col('Materiel.id')), 'total'],
      ],
      group: ['type.id', 'type.nom'],
      order: [[sequelize.literal('total'), 'DESC']],
      limit: 8,
      raw: true,
    }),
    Materiel.findAll({
      ...baseMateriel,
      include: [...baseMateriel.include, { model: Unite, as: 'unite', attributes: [] }],
      attributes: [
        [sequelize.fn('COALESCE', sequelize.col('unite.sigle'), sequelize.col('unite.nom')), 'libelle'],
        [sequelize.fn('COUNT', sequelize.col('Materiel.id')), 'total'],
      ],
      group: ['unite.id', 'unite.sigle', 'unite.nom'],
      order: [[sequelize.literal('total'), 'DESC']],
      limit: 8,
      raw: true,
    }),
    Agent.count({ where: whereAgent }),
    Projet.count({ where: { ...whereProjet, statut: STATUT_PROJET.EN_COURS } }),
    Affectation.findAll({
      where: { ...whereAffectation, date_retour: { [Op.lt]: aujourdHui } },
      include: includeAffectationDetail,
      order: [['date_retour', 'ASC']],
      limit: 8,
    }),
    Affectation.count({ where: { ...whereAffectation, date_retour: { [Op.lt]: aujourdHui } } }),
    Projet.findAll({
      where: { ...whereProjet, statut: STATUT_PROJET.EN_COURS, date_fin: { [Op.between]: [aujourdHui, horizon] } },
      attributes: ['id', 'nom', 'date_fin'],
      order: [['date_fin', 'ASC']],
      limit: 8,
    }),
    // Projets clôturés dont du matériel est encore affecté : à régulariser.
    Projet.findAll({
      where: {
        ...whereProjet,
        statut: [STATUT_PROJET.TERMINE, STATUT_PROJET.ANNULE],
        [Op.and]: sequelize.literal(
          "EXISTS (SELECT 1 FROM affectations a WHERE a.projet_id = `Projet`.`id` AND a.statut = 'en_cours')"
        ),
      },
      attributes: [
        'id',
        'nom',
        'statut',
        [
          sequelize.literal(
            "(SELECT COUNT(*) FROM affectations a WHERE a.projet_id = `Projet`.`id` AND a.statut = 'en_cours')"
          ),
          'nb_materiels',
        ],
      ],
      limit: 8,
    }),
    Materiel.count({
      ...baseMateriel,
      where: {
        [Op.and]: [
          whereMateriel,
          { statut: { [Op.ne]: STATUT_MATERIEL.REFORME } },
          { date_fin_garantie: { [Op.between]: [aujourdHui, dansNJours(60)] } },
        ],
      },
    }),
    Journal.findAll({
      where: unites ? { unite_id: unites } : {},
      attributes: ['id', 'date_mouvement', 'entite', 'action', 'type_mouvement', 'commentaire', 'created_by'],
      order: [['date_mouvement', 'DESC']],
      limit: 8,
    }),
  ]);

  const parc = Object.values(STATUT_MATERIEL).reduce((acc, statut) => ({ ...acc, [statut]: 0 }), {});
  parStatut.forEach((ligne) => {
    parc[ligne.statut] = Number(ligne.total);
  });
  const totalParc = Object.values(parc).reduce((a, b) => a + b, 0);

  res.json({
    indicateurs: {
      total_materiels: totalParc,
      ...parc,
      taux_utilisation:
        totalParc - parc.reforme > 0 ? Math.round((parc.affecte / (totalParc - parc.reforme)) * 100) : 0,
      valeur_parc: Number((valeurParc[0] && valeurParc[0].total) || 0),
      agents_actifs: agentsActifs,
      projets_en_cours: projetsEnCours,
      retours_en_retard: nbRetards,
      garanties_a_echeance: garanties,
    },
    repartition: {
      par_type: parType.map((l) => ({ libelle: l.libelle || 'Non renseigné', total: Number(l.total) })),
      par_unite: parUnite.map((l) => ({ libelle: l.libelle || 'Non rattaché', total: Number(l.total) })),
    },
    alertes: {
      retards,
      projets_echeance: projetsEcheance,
      projets_clos_avec_materiel: projetsClosAvecMateriel,
    },
    activite,
  });
});
