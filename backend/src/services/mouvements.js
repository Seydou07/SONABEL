/**
 * Mouvements de matériel : sortie (affectation), retour, transfert et
 * annulation.
 *
 * Chaque mouvement est exécuté dans une transaction avec verrouillage de
 * la ligne du matériel, de sorte que deux opérateurs ne puissent pas
 * affecter simultanément le même matériel. Le statut du matériel est
 * toujours mis à jour en cohérence avec ses affectations.
 */
const {
  sequelize,
  Materiel,
  Affectation,
  DocumentAffectation,
  Agent,
  Localisation,
} = require('../models');
const {
  STATUT_MATERIEL,
  STATUT_AFFECTATION,
  ENTITE,
  ACTION,
} = require('../config/constants');
const { AppError } = require('../utils/errors');
const { journaliser } = require('./journal');
const input = require('../utils/input');

/** Nombre maximal de matériels traités en une seule sortie groupée. */
const MAX_SORTIE_GROUPEE = 50;

/** Sous-dossier de stockage des PV de remise joints aux affectations. */
const DOSSIER_DOCUMENTS = 'pv_reception';

/**
 * Lit et contrôle le bénéficiaire d'une affectation.
 * Au moins un agent, un service ou un projet doit être renseigné.
 */
async function lireBeneficiaire(body, transaction) {
  const beneficiaire = {
    agent_id: input.id(body.agent_id),
    unite_id: input.id(body.unite_id),
    projet_id: input.id(body.projet_id),
    localisation_id: input.id(body.localisation_id),
  };

  if (!beneficiaire.agent_id && !beneficiaire.unite_id && !beneficiaire.projet_id) {
    throw AppError.badRequest('Indiquez le bénéficiaire : un agent, un service ou un projet.');
  }

  if (beneficiaire.agent_id) {
    const agent = await Agent.findByPk(beneficiaire.agent_id, { transaction });
    if (!agent) throw AppError.badRequest('Agent introuvable.');
    if (!agent.actif) throw AppError.badRequest('Cet agent est inactif : il ne peut pas recevoir de matériel.');
    // Par défaut, le matériel est rattaché au service de l'agent.
    if (!beneficiaire.unite_id) beneficiaire.unite_id = agent.unite_id;
  }

  return beneficiaire;
}

/** Libellé court d'un matériel pour le journal. */
const designation = (materiel) =>
  `${materiel.libelle}${materiel.code_inventaire ? ` [${materiel.code_inventaire}]` : ''}`;

/** Charge et verrouille un matériel, en vérifiant qu'il est disponible. */
async function materielDisponible(materielId, transaction) {
  const materiel = await Materiel.findByPk(materielId, { transaction, lock: transaction.LOCK.UPDATE });
  if (!materiel) throw AppError.notFound('Matériel introuvable.');

  const messages = {
    [STATUT_MATERIEL.AFFECTE]: 'est déjà affecté. Enregistrez son retour ou utilisez un transfert.',
    [STATUT_MATERIEL.EN_REPARATION]: 'est en réparation et ne peut pas être affecté.',
    [STATUT_MATERIEL.REFORME]: 'est réformé et ne peut plus être affecté.',
  };
  if (messages[materiel.statut]) {
    throw AppError.conflict(`Le matériel ${designation(materiel)} ${messages[materiel.statut]}`);
  }
  return materiel;
}

/**
 * Crée l'affectation d'un matériel déjà verrouillé et met à jour son statut.
 * @private
 */
async function affecter(materiel, donnees, { user, fichier, transaction }) {
  const affectation = await Affectation.create(
    {
      materiel_id: materiel.id,
      ...donnees.beneficiaire,
      date_affectation: donnees.date_affectation,
      date_retour: donnees.date_retour,
      etat_sortie: donnees.etat_sortie || materiel.etat_id,
      commentaire: donnees.commentaire,
      statut: STATUT_AFFECTATION.EN_COURS,
      created_by: user.username,
    },
    { transaction }
  );

  await materiel.update(
    { statut: STATUT_MATERIEL.AFFECTE, etat_id: donnees.etat_sortie || materiel.etat_id },
    { transaction }
  );

  if (fichier) {
    await DocumentAffectation.create(
      {
        affectation_id: affectation.id,
        nom_fichier: fichier.filename,
        chemin_fichier: `${DOSSIER_DOCUMENTS}/${fichier.filename}`,
        taille_fichier: fichier.size,
        type_mime: fichier.mimetype,
      },
      { transaction }
    );
  }

  return affectation;
}

/** Lit les champs communs d'une sortie. */
function lireSortie(body) {
  const donnees = {
    date_affectation: input.date(body.date_affectation) || input.today(),
    date_retour: input.date(body.date_retour),
    etat_sortie: input.id(body.etat_sortie),
    commentaire: input.text(body.commentaire, 2000),
  };
  if (donnees.date_retour && donnees.date_retour < donnees.date_affectation) {
    throw AppError.badRequest('La date de retour prévue doit être postérieure à la date de sortie.');
  }
  return donnees;
}

/**
 * Sortie d'un ou plusieurs matériels vers un même bénéficiaire.
 * @param {object} body    Données du formulaire (materiel_ids ou materiel_id, bénéficiaire, dates...)
 * @param {object} contexte { user, fichier, verifierMateriel }
 * @returns {Promise<number[]>} Identifiants des affectations créées
 */
async function sortie(body, { user, fichier, verifierMateriel }) {
  const materielIds = input.ids(body.materiel_ids || body.materiel_id);
  if (materielIds.length === 0) throw AppError.badRequest('Sélectionnez au moins un matériel.');
  if (materielIds.length > MAX_SORTIE_GROUPEE) {
    throw AppError.badRequest(`Une sortie groupée est limitée à ${MAX_SORTIE_GROUPEE} matériels.`);
  }
  const donnees = lireSortie(body);

  return sequelize.transaction(async (transaction) => {
    donnees.beneficiaire = await lireBeneficiaire(body, transaction);
    const creees = [];

    for (const materielId of materielIds) {
      const materiel = await materielDisponible(materielId, transaction);
      verifierMateriel(materiel);
      const affectation = await affecter(materiel, donnees, { user, fichier, transaction });
      creees.push(affectation.id);

      await journaliser(
        {
          entite: ENTITE.MATERIEL,
          action: ACTION.AFFECTATION,
          commentaire: `Sortie de ${designation(materiel)}`,
          materielId: materiel.id,
          nouvelAgentId: donnees.beneficiaire.agent_id,
          nouveauProjetId: donnees.beneficiaire.projet_id,
          uniteId: donnees.beneficiaire.unite_id || materiel.unite_id,
          details: { affectation: affectation.id, retour_prevu: donnees.date_retour },
          user,
        },
        { transaction }
      );
    }
    return creees;
  });
}

/** Charge une affectation en cours avec son matériel verrouillé. */
async function affectationEnCours(affectationId, transaction) {
  const affectation = await Affectation.findByPk(affectationId, { transaction, lock: transaction.LOCK.UPDATE });
  if (!affectation) throw AppError.notFound('Affectation introuvable.');
  if (affectation.statut !== STATUT_AFFECTATION.EN_COURS) {
    throw AppError.conflict('Cette affectation est déjà clôturée.');
  }
  const materiel = await Materiel.findByPk(affectation.materiel_id, { transaction, lock: transaction.LOCK.UPDATE });
  return { affectation, materiel };
}

/**
 * Retour d'un matériel affecté.
 * Le matériel redevient disponible en magasin, ou passe en réparation si
 * son état le nécessite.
 */
async function retour(affectationId, body, { user }) {
  const dateRetour = input.date(body.date_retour_effective) || input.today();
  const etatRetour = input.id(body.etat_retour);
  const localisationId = input.id(body.localisation_id);
  const statutApres =
    input.oneOf(body.statut_apres, [STATUT_MATERIEL.EN_STOCK, STATUT_MATERIEL.EN_REPARATION]) ||
    STATUT_MATERIEL.EN_STOCK;

  return sequelize.transaction(async (transaction) => {
    const { affectation, materiel } = await affectationEnCours(affectationId, transaction);

    if (dateRetour < affectation.date_affectation) {
      throw AppError.badRequest('La date de retour ne peut pas précéder la date de sortie.');
    }

    const magasin = localisationId ? await Localisation.findByPk(localisationId, { transaction }) : null;

    await affectation.update(
      {
        statut: STATUT_AFFECTATION.TERMINE,
        date_retour_effective: dateRetour,
        etat_retour: etatRetour,
        destination_retour: magasin ? magasin.nom : null,
        commentaire_retour: input.text(body.commentaire_retour, 2000),
      },
      { transaction }
    );

    if (materiel) {
      await materiel.update(
        {
          statut: statutApres,
          etat_id: etatRetour || materiel.etat_id,
          localisation_id: localisationId || materiel.localisation_id,
        },
        { transaction }
      );

      await journaliser(
        {
          entite: ENTITE.MATERIEL,
          action: ACTION.RETOUR,
          commentaire:
            `Retour de ${designation(materiel)}` +
            (magasin ? ` vers ${magasin.nom}` : '') +
            (statutApres === STATUT_MATERIEL.EN_REPARATION ? ' (mis en réparation)' : ''),
          materielId: materiel.id,
          ancienAgentId: affectation.agent_id,
          ancienProjetId: affectation.projet_id,
          uniteId: affectation.unite_id || materiel.unite_id,
          details: { affectation: affectation.id },
          user,
        },
        { transaction }
      );
    }
    return affectation.id;
  });
}

/**
 * Transfert d'un matériel affecté vers un nouveau bénéficiaire, sans
 * passage par le magasin : l'affectation courante est clôturée et une
 * nouvelle affectation est ouverte dans la même transaction.
 */
async function transfert(affectationId, body, { user, fichier }) {
  const donnees = lireSortie(body);

  return sequelize.transaction(async (transaction) => {
    const { affectation, materiel } = await affectationEnCours(affectationId, transaction);
    if (!materiel) throw AppError.conflict('Le matériel de cette affectation n’existe plus.');

    donnees.beneficiaire = await lireBeneficiaire(body, transaction);
    if (
      donnees.beneficiaire.agent_id === affectation.agent_id &&
      donnees.beneficiaire.projet_id === affectation.projet_id &&
      donnees.beneficiaire.unite_id === affectation.unite_id
    ) {
      throw AppError.badRequest('Le nouveau bénéficiaire est identique au bénéficiaire actuel.');
    }

    await affectation.update(
      {
        statut: STATUT_AFFECTATION.TERMINE,
        date_retour_effective: donnees.date_affectation,
        etat_retour: donnees.etat_sortie || materiel.etat_id,
        destination_retour: 'Transfert',
        commentaire_retour: donnees.commentaire,
      },
      { transaction }
    );

    const nouvelle = await affecter(materiel, donnees, { user, fichier, transaction });

    await journaliser(
      {
        entite: ENTITE.MATERIEL,
        action: ACTION.TRANSFERT,
        commentaire: `Transfert de ${designation(materiel)}`,
        materielId: materiel.id,
        ancienAgentId: affectation.agent_id,
        nouvelAgentId: donnees.beneficiaire.agent_id,
        ancienProjetId: affectation.projet_id,
        nouveauProjetId: donnees.beneficiaire.projet_id,
        uniteId: donnees.beneficiaire.unite_id || materiel.unite_id,
        details: { affectation_cloturee: affectation.id, nouvelle_affectation: nouvelle.id },
        user,
      },
      { transaction }
    );
    return nouvelle.id;
  });
}

/**
 * Annulation d'une affectation saisie par erreur : le matériel retourne
 * en stock comme si la sortie n'avait pas eu lieu.
 */
async function annulation(affectationId, body, { user }) {
  const motif = input.text(body.motif, 2000);
  if (!motif) throw AppError.badRequest("Le motif d'annulation est obligatoire.");

  return sequelize.transaction(async (transaction) => {
    const { affectation, materiel } = await affectationEnCours(affectationId, transaction);

    await affectation.update(
      { statut: STATUT_AFFECTATION.ANNULE, commentaire_retour: `Annulation : ${motif}` },
      { transaction }
    );
    if (materiel) await materiel.update({ statut: STATUT_MATERIEL.EN_STOCK }, { transaction });

    await journaliser(
      {
        entite: ENTITE.AFFECTATION,
        action: ACTION.ANNULATION,
        commentaire: `Annulation de l'affectation n°${affectation.id}${materiel ? ` (${designation(materiel)})` : ''} : ${motif}`,
        materielId: affectation.materiel_id,
        ancienAgentId: affectation.agent_id,
        ancienProjetId: affectation.projet_id,
        uniteId: affectation.unite_id,
        user,
      },
      { transaction }
    );
    return affectation.id;
  });
}

module.exports = { sortie, retour, transfert, annulation, designation, DOSSIER_DOCUMENTS };
