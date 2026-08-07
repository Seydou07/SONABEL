// controllers/affectationController.js
const { Affectation, Materiel, Agent, Projet, EtatMateriel, PvReceptionAffectation, Historique, TypeMateriel, Marque, sequelize } = require('../models');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// ─── GET ALL ─────────────────────────────────────────────
exports.getAllAffectations = async (req, res) => {
  try {
    const where = {};
    const { projet_id, localisation_id, unite_id } = req.query;

    if (projet_id && projet_id !== 'ALL') {
      where.projet_id = projet_id;
    } else if (req.projectFilter && req.projectFilter.projet_id) {
      where.projet_id = req.projectFilter.projet_id;
    }

    const uniteFilterId = unite_id || (req.uniteFilter ? req.uniteFilter.unite_id : null);
    if (uniteFilterId && uniteFilterId !== 'ALL' && uniteFilterId !== 'null' && uniteFilterId !== 'undefined') {
      where.unite_id = uniteFilterId;
    }

    if (localisation_id && localisation_id !== 'ALL') {
      // Pour les affectations, on filtre souvent par le magasin d'origine du matériel
      // Mais dans ce schéma, c'est le Materiel qui a la localisation_id
    }

    const affectations = await Affectation.findAll({
      where: where,
      include: [
        { 
          model: Materiel, 
          where: (localisation_id && localisation_id !== 'ALL') ? { localisation_id: localisation_id } : undefined,
          include: [
            { model: TypeMateriel },
            { model: Marque }
          ]
        },
        {
          model: Agent
        },
        { model: Projet, as: 'projet', required: false },
        { model: EtatMateriel, as: 'etatSortie', attributes: ['id', 'libelle', 'couleur'], required: false },
        { model: EtatMateriel, as: 'etatRetour', attributes: ['id', 'libelle', 'couleur'], required: false },
        { model: PvReceptionAffectation, as: 'pvReception', required: false }
      ],
      order: [['createdAt', 'DESC']]
    });

    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const cleaned = affectations.map(aff => {
      const plain = aff.get({ plain: true });
      if (plain.pvReception?.length > 0) {
        plain.pv_reception_url = `${baseUrl}/uploads/pv_reception/${plain.pvReception[0].nom_fichier}`;
      }
      delete plain.pvReception;
      return plain;
    });

    res.json(cleaned);
  } catch (error) {
    console.error('❌ Erreur récupération affectations:', error);
    res.status(500).json({ message: 'Erreur lors de la récupération des affectations', error: error.message });
  }
};

// ─── GET BY ID ───────────────────────────────────────────
exports.getAffectationById = async (req, res) => {
  try {
    const affectation = await Affectation.findByPk(req.params.id, {
      include: [
        { 
          model: Materiel, 
          include: [
            { model: TypeMateriel },
            { model: Marque }
          ]
        },
        { model: Agent },
        { model: Projet, as: 'projet' },
        { model: EtatMateriel, as: 'etatSortie', attributes: ['id', 'libelle', 'couleur'], required: false },
        { model: EtatMateriel, as: 'etatRetour', attributes: ['id', 'libelle', 'couleur'], required: false }
      ]
    });
    if (!affectation) return res.status(404).json({ message: 'Affectation non trouvée' });
    res.json(affectation.get({ plain: true }));
  } catch (error) {
    console.error('Erreur récupération affectation:', error);
    res.status(500).json({ message: 'Erreur lors de la récupération' });
  }
};

// ─── CREATE (CHECK-OUT) ──────────────────────────────────
exports.createAffectation = async (req, res) => {
  try {
    const { materiel_id, agent_id, projet_id, date_affectation, date_retour, commentaire, etat_sortie, unite_id } = req.body;

    // Si materiel_id est présent, vérifier qu'il existe et qu'il n'est pas déjà affecté
    let finalEtatSortieId = etat_sortie;
    if (materiel_id) {
      const materiel = await Materiel.findByPk(materiel_id);
      if (!materiel) return res.status(404).json({ message: 'Matériel non trouvé' });

      // Vérifier si le matériel est déjà affecté (statut 'en_cours')
      const existingAffectation = await Affectation.findOne({
        where: { materiel_id: parseInt(materiel_id), statut: 'en_cours' },
        include: [{ model: Agent, attributes: ['nom', 'prenom'] }]
      });

      if (existingAffectation) {
        return res.status(400).json({
          message: `Ce matériel est déjà affecté à ${existingAffectation.Agent?.nom || 'un agent'} ${existingAffectation.Agent?.prenom || ''}. Terminez d'abord l'affectation actuelle.`
        });
      }

      // Helper function for find or create
      const findOrCreateEntity = async (Model, value, field = 'nom') => {
        if (!value || (typeof value === 'string' && value.trim() === '')) return null;
        if (!isNaN(value) && value !== '') return parseInt(value);
        try {
          const [entity] = await Model.findOrCreate({
            where: { [field]: value.trim() },
            defaults: { [field]: value.trim() }
          });
          return entity.id;
        } catch (err) {
          console.error(`Error findOrCreate ${Model.name}:`, err);
          return null;
        }
      };

      // Gérer l'état de sortie s'il est fourni sous forme de texte
      finalEtatSortieId = await findOrCreateEntity(EtatMateriel, etat_sortie, 'libelle') || materiel.etat_id;
    }

    // Créer l'affectation
    const affectation = await Affectation.create({
      materiel_id: materiel_id ? parseInt(materiel_id) : null,
      agent_id: agent_id ? parseInt(agent_id) : null,
      projet_id: projet_id ? parseInt(projet_id) : null,
      date_affectation,
      date_retour: date_retour || null,
      etat_sortie: finalEtatSortieId, 
      commentaire: commentaire || '',
      statut: 'en_cours',
      unite_id: unite_id || null,
      created_by: req.user?.username || 'system'
    });

    // Mettre à jour le projet_id de l'agent si un projet est spécifié
    if (projet_id && agent_id) {
      await Agent.update(
        { projet_id: parseInt(projet_id) },
        { where: { id: parseInt(agent_id) } }
      );
    }

    // Upload PV si présent
    if (req.file) {
      await PvReceptionAffectation.create({
        affectation_id: affectation.id,
        nom_fichier: req.file.filename,
        chemin_fichier: req.file.path,
        taille_fichier: req.file.size,
        type_mime: req.file.mimetype
      });
    }

    // Historique
    try {
      await Historique.create({
        materiel_id: materiel_id ? parseInt(materiel_id) : null,
        nouvel_agent_id: agent_id ? parseInt(agent_id) : null,
        nouvel_projet_id: projet_id ? parseInt(projet_id) : null,
        type_mouvement: 'Affectation',
        date_mouvement: new Date(),
        commentaire: materiel_id ? `Check-out: matériel affecté` : `Affectation Agent au Projet`,
        created_by: req.user?.username || 'system'
      });
    } catch (e) { console.error('Historique error:', e); }

    // Récupérer avec includes
    const created = await Affectation.findByPk(affectation.id, {
      include: [
        { 
          model: Materiel, 
          required: false,
          include: [
            { model: TypeMateriel },
            { model: Marque }
          ]
        },
        { model: Agent },
        { model: Projet, as: 'projet', required: false },
        { model: EtatMateriel, as: 'etatSortie', attributes: ['id', 'libelle', 'couleur'], required: false }
      ]
    });

    res.status(201).json({
      message: 'Affectation créée avec succès (Check-out)',
      affectation: created.get({ plain: true })
    });
  } catch (error) {
    console.error('Erreur création affectation:', error);
    res.status(500).json({ message: 'Erreur lors de la création', error: error.message });
  }
};

// ─── CHECK-IN (RETOUR) ──────────────────────────────────
exports.checkinAffectation = async (req, res) => {
  try {
    const { etat_retour, destination_retour, commentaire_retour } = req.body;
    
    const affectation = await Affectation.findByPk(req.params.id, {
      include: [
        { model: Materiel },
        { model: Agent, attributes: ['id', 'nom', 'prenom'] },
        { model: Projet, as: 'projet', attributes: ['id', 'nom', 'date_debut', 'date_fin'], required: false }
      ]
    });

    if (!affectation) return res.status(404).json({ message: 'Affectation non trouvée' });
    if (affectation.statut !== 'en_cours') {
      return res.status(400).json({ message: 'Cette affectation n\'est plus en cours' });
    }

    // Helper function for find or create
    const findOrCreateEntity = async (Model, value, field = 'nom') => {
      if (!value || (typeof value === 'string' && value.trim() === '')) return null;
      if (!isNaN(value) && value !== '') return parseInt(value);
      try {
        const [entity] = await Model.findOrCreate({
          where: { [field]: value.trim() },
          defaults: { [field]: value.trim() }
        });
        return entity.id;
      } catch (err) {
        console.error(`Error findOrCreate ${Model.name}:`, err);
        return null;
      }
    };

    // Gérer l'état de retour
    const finalEtatRetourId = await findOrCreateEntity(EtatMateriel, etat_retour, 'libelle');

    // Mettre à jour l'affectation
    await affectation.update({
      statut: 'termine',
      etat_retour: finalEtatRetourId,
      date_retour_effective: new Date().toISOString().split('T')[0],
      destination_retour: destination_retour || 'Magasin',
      commentaire_retour: commentaire_retour || ''
    });

    // Mettre à jour l'état physique du matériel
    if (affectation.Materiel) {
      await affectation.Materiel.update({ etat_id: finalEtatRetourId });
    }

    // Historique
    try {
      await Historique.create({
        materiel_id: affectation.materiel_id,
        ancien_agent_id: affectation.agent_id,
        ancien_projet_id: affectation.projet_id,
        type_mouvement: 'Retour',
        date_mouvement: new Date(),
        commentaire: `Check-in: matériel retourné → ${destination_retour || 'Magasin'}`,
        created_by: req.user?.username || 'system'
      });
    } catch (e) { console.error('Historique error:', e); }

    res.json({ message: 'Check-in validé avec succès. Matériel retourné.' });
  } catch (error) {
    console.error('Erreur check-in:', error);
    res.status(500).json({ message: 'Erreur lors du check-in', error: error.message });
  }
};

// ─── PENDING RETURNS ─────────────────────────────────────
exports.getPendingReturns = async (req, res) => {
  try {
    const { Op } = require('sequelize');
    const today = new Date().toISOString().split('T')[0];

    const pending = await Affectation.findAll({
      where: {
        statut: 'en_cours',
        date_retour: { [Op.lte]: today }
      },
      include: [
        { 
          model: Materiel, 
          attributes: ['id', 'libelle', 'numero_serie', 'type_id', 'marque_id'],
          include: [
            { model: TypeMateriel, attributes: ['nom'] },
            { model: Marque, attributes: ['nom'] }
          ]
        },
        { model: Agent, attributes: ['id', 'nom', 'prenom', 'matricule'] },
        { model: Projet, as: 'projet', attributes: ['id', 'nom', 'date_debut', 'date_fin'], required: false },
        { model: EtatMateriel, as: 'etatSortie', attributes: ['id', 'libelle', 'couleur'], required: false }
      ],
      order: [['date_retour', 'ASC']]
    });

    res.json(pending.map(p => p.get({ plain: true })));
  } catch (error) {
    console.error('Erreur pending returns:', error);
    res.status(500).json({ message: 'Erreur', error: error.message });
  }
};

// ─── UPDATE ──────────────────────────────────────────────
exports.updateAffectation = async (req, res) => {
  try {
    const affectation = await Affectation.findByPk(req.params.id);
    if (!affectation) return res.status(404).json({ message: 'Affectation non trouvée' });

    const oldValues = {
      materiel_id: affectation.materiel_id,
      agent_id: affectation.agent_id,
      projet_id: affectation.projet_id,
      date_affectation: affectation.date_affectation,
      date_retour: affectation.date_retour,
      statut: affectation.statut
    };

    await affectation.update(req.body);

    // Calculer les modifications
    const details = {};
    Object.keys(oldValues).forEach(key => {
      const oldVal = oldValues[key] || '';
      const newVal = req.body[key] !== undefined ? req.body[key] : oldVal;
      if (String(oldVal) !== String(newVal)) {
        details[key] = { ancien: oldVal || '—', nouveau: newVal || '—' };
      }
    });

    if (Object.keys(details).length > 0) {
      try {
        await Historique.create({
          materiel_id: affectation.materiel_id,
          type_mouvement: 'Affectation',
          date_mouvement: new Date(),
          commentaire: `Modification de l'affectation #${affectation.id}`,
          details: details,
          created_by: req.user?.username || 'system'
        });
      } catch (e) {
        console.error('Historique error:', e);
      }
    }

    const updated = await Affectation.findByPk(req.params.id, {
      include: [
        { 
          model: Materiel, 
          include: [
            { model: TypeMateriel },
            { model: Marque }
          ]
        },
        { model: Agent },
        { model: Projet, as: 'projet', required: false }
      ]
    });

    res.json({ message: 'Affectation modifiée avec succès', affectation: updated.get({ plain: true }) });
  } catch (error) {
    console.error('Erreur modification:', error);
    res.status(500).json({ message: 'Erreur', error: error.message });
  }
};

// ─── DELETE ──────────────────────────────────────────────
exports.deleteAffectation = async (req, res) => {
  try {
    const affectation = await Affectation.findByPk(req.params.id, {
      include: [
        { 
          model: Materiel, 
          include: [
            { model: TypeMateriel },
            { model: Marque }
          ]
        },
        { model: Agent }
      ]
    });
    if (!affectation) return res.status(404).json({ message: 'Affectation non trouvée' });

    // Historique
    try {
      await Historique.create({
        materiel_id: affectation.materiel_id,
        ancien_agent_id: affectation.agent_id,
        type_mouvement: 'Suppression affectation',
        date_mouvement: new Date(),
        commentaire: `Suppression de l'affectation: ${affectation.Materiel?.libelle || 'matériel'} (était chez ${affectation.Agent?.nom || ''} ${affectation.Agent?.prenom || ''})`,
        created_by: req.user?.username || 'system'
      });
    } catch (e) { console.error('Historique error:', e); }

    await affectation.destroy();
    res.json({ message: 'Affectation supprimée avec succès' });
  } catch (error) {
    console.error('Erreur suppression:', error);
    res.status(500).json({ message: 'Erreur', error: error.message });
  }
};