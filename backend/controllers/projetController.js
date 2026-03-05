// controllers/projetController.js
const { Projet, Agent, Historique } = require('../models');

// Récupérer tous les projets
exports.getAllProjets = async (req, res) => {
  try {
    const queryOptions = {
      order: [['createdAt', 'DESC']]
    };

    if (req.serviceFilter) {
      queryOptions.where = { service: req.serviceFilter.service };
    }

    const projets = await Projet.findAll(queryOptions);

    const cleanedProjets = projets.map(projet => projet.get({ plain: true }));
    res.json(cleanedProjets);
  } catch (error) {
    console.error('Erreur récupération projets:', error);
    res.status(500).json({ message: 'Erreur lors de la récupération des projets' });
  }
};

// Récupérer un projet par ID - AVEC RECHERCHE MANUELLE DES AGENTS
exports.getProjetById = async (req, res) => {
  try {
    // 1. Récupérer le projet
    const projet = await Projet.findByPk(req.params.id);

    if (!projet) {
      return res.status(404).json({ message: 'Projet non trouvé' });
    }

    // 2. Récupérer les agents de ce projet manuellement
    const agents = await Agent.findAll({
      where: { projet_id: req.params.id },
      attributes: ['id', 'nom', 'prenom', 'matricule', 'email', 'telephone']
    });

    // 3. Combiner les données
    const cleanedProjet = projet.get({ plain: true });
    cleanedProjet.agents = agents;

    console.log(`Projet ${req.params.id} avec ${agents.length} agents:`, cleanedProjet);
    res.json(cleanedProjet);
  } catch (error) {
    console.error('Erreur récupération projet:', error);
    res.status(500).json({ message: 'Erreur lors de la récupération du projet' });
  }
};

// Créer un projet
exports.createProjet = async (req, res) => {
  try {
    const { nom, description, date_debut, date_fin, statut, budget } = req.body;

    const projet = await Projet.create({
      nom,
      description,
      date_debut,
      date_fin,
      statut: statut || 'en_cours',
      budget,
      service: req.user.service || null
    });

    const cleanedProjet = projet.get({ plain: true });

    // Tracer l'ajout dans l'historique
    try {
      await Historique.create({
        nouvel_projet_id: projet.id,
        type_mouvement: 'projet',
        date_mouvement: new Date(),
        commentaire: `Ajout du projet: ${nom}`
      });
    } catch (histError) {
      console.error('Erreur trace historique (non-bloquant):', histError);
    }

    res.status(201).json({
      message: 'Projet créé avec succès',
      projet: cleanedProjet
    });
  } catch (error) {
    console.error('Erreur création projet:', error);
    res.status(500).json({ message: 'Erreur lors de la création du projet' });
  }
};

// Modifier un projet
exports.updateProjet = async (req, res) => {
  try {
    const projet = await Projet.findByPk(req.params.id);
    if (!projet) {
      return res.status(404).json({ message: 'Projet non trouvé' });
    }

    // Capturer les anciennes valeurs
    const oldValues = {
      nom: projet.nom,
      description: projet.description,
      statut: projet.statut,
      date_debut: projet.date_debut,
      date_fin: projet.date_fin,
      budget: projet.budget
    };

    const updateData = { ...req.body };
    const today = new Date().toISOString().split('T')[0];

    // Synchronisation automatique du statut si non bloqué manuellement par suspendu/annule
    if (!['suspendu', 'annule'].includes(updateData.statut || projet.statut)) {
      const dDebut = updateData.date_debut || projet.date_debut;
      const dFin = updateData.date_fin || projet.date_fin;

      if (dFin && today > dFin) {
        updateData.statut = 'termine';
      } else if (dDebut && today >= dDebut) {
        if (updateData.statut !== 'termine') {
          updateData.statut = 'en_cours';
        }
      }
    }

    // Si terminé, on s'assure d'avoir une date de fin
    if (updateData.statut === 'termine' && !updateData.date_fin && !projet.date_fin) {
      updateData.date_fin = today;
    }

    await projet.update(updateData);

    // Calculer les modifications
    const details = {};
    Object.keys(oldValues).forEach(key => {
      const oldVal = oldValues[key];
      const newVal = req.body[key] !== undefined ? req.body[key] : oldVal;
      if (String(oldVal || '') !== String(newVal || '')) {
        details[key] = { ancien: oldVal || '—', nouveau: newVal || '—' };
      }
    });

    // Tracer dans l'historique avec les détails
    try {
      await Historique.create({
        nouvel_projet_id: projet.id,
        type_mouvement: 'projet',
        date_mouvement: new Date(),
        commentaire: `Modification du projet: ${projet.nom}`,
        details: Object.keys(details).length > 0 ? details : null
      });
    } catch (histError) {
      console.error('Erreur trace historique (non-bloquant):', histError);
    }

    const updatedProjet = await Projet.findByPk(req.params.id);
    const cleanedProjet = updatedProjet.get({ plain: true });

    res.json({
      message: 'Projet modifié avec succès',
      projet: cleanedProjet
    });
  } catch (error) {
    console.error('Erreur modification projet:', error);
    res.status(500).json({ message: 'Erreur lors de la modification du projet' });
  }
};

// Supprimer un projet
exports.deleteProjet = async (req, res) => {
  try {
    const projet = await Projet.findByPk(req.params.id);
    if (!projet) {
      return res.status(404).json({ message: 'Projet non trouvé' });
    }

    // Vérifier les agents
    const agentsCount = await Agent.count({ where: { projet_id: req.params.id } });
    if (agentsCount > 0) {
      return res.status(400).json({
        message: 'Impossible de supprimer ce projet car il a des agents affectés',
        details: `${agentsCount} agent(s) lié(s) à ce projet`
      });
    }

    // Vérifier les autres dépendances
    const { Affectation, Materiel, PvReception } = require('../models');

    const affectationsCount = await Affectation.count({ where: { projet_id: req.params.id } });
    const materielsCount = await Materiel.count({ where: { id_projet: req.params.id } });
    const pvCount = await PvReception.count({ where: { projet_id: req.params.id } });

    if (affectationsCount > 0 || materielsCount > 0 || pvCount > 0) {
      return res.status(400).json({
        message: 'Impossible de supprimer ce projet car il est utilisé ailleurs'
      });
    }

    // Créer une trace dans l'historique avant de supprimer
    try {
      await Historique.create({
        ancien_projet_id: projet.id,
        type_mouvement: 'projet',
        date_mouvement: new Date(),
        commentaire: `Suppression du projet: ${projet.nom}`
      });
    } catch (histError) {
      console.error('Erreur trace historique (non-bloquant):', histError);
    }

    await projet.destroy();
    res.json({ message: 'Projet supprimé avec succès' });
  } catch (error) {
    console.error('Erreur suppression projet:', error);
    res.status(500).json({ message: 'Erreur lors de la suppression du projet' });
  }
};