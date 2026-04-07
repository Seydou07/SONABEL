// controllers/projetController.js
const { Projet, Agent, Historique, Affectation, Materiel, EtatMateriel } = require('../models');

// Récupérer tous les projets
exports.getAllProjets = async (req, res) => {
  try {
    const queryOptions = {
      order: [['createdAt', 'DESC']],
      include: [
        { model: Agent, as: 'agents', attributes: ['id', 'nom', 'prenom', 'matricule'] }
      ]
    };

    if (req.serviceFilter) {
      queryOptions.where = req.serviceFilter;
    }

    const projets = await Projet.findAll(queryOptions);
    const cleanedProjets = projets.map(projet => projet.get({ plain: true }));
    res.json(cleanedProjets);
  } catch (error) {
    console.error('Erreur récupération projets:', error);
    res.status(500).json({ message: 'Erreur lors de la récupération des projets' });
  }
};

// Récupérer un projet par ID — AVEC AGENTS + MATÉRIELS DYNAMIQUES
exports.getProjetById = async (req, res) => {
  try {
    const where = { id: req.params.id };
    if (req.serviceFilter) {
      Object.assign(where, req.serviceFilter);
    }
    
    const projet = await Projet.findOne({ where });
    if (!projet) return res.status(404).json({ message: 'Projet non trouvé' });

    // Agents affectés à ce projet (via table agents.projet_id)
    const agents = await Agent.findAll({
      where: { projet_id: req.params.id },
      attributes: ['id', 'nom', 'prenom', 'matricule', 'email', 'telephone', 'service']
    });

    const { Marque, TypeMateriel } = require('../models');
    // Affectations en cours pour ce projet (matériels + agents dynamiques)
    const affectationsEnCours = await Affectation.findAll({
      where: { projet_id: req.params.id, statut: 'en_cours' },
      include: [
        { 
          model: Materiel, 
          attributes: ['id', 'libelle', 'numero_serie'],
          include: [
            { model: Marque, attributes: ['id', 'nom'] },
            { model: TypeMateriel, attributes: ['id', 'nom'] }
          ]
        },
        { model: Agent, attributes: ['id', 'nom', 'prenom', 'matricule'] },
        { model: EtatMateriel, as: 'etatSortie', attributes: ['id', 'libelle', 'couleur'], required: false }
      ]
    });

    const cleanedProjet = projet.get({ plain: true });
    cleanedProjet.agents = agents;
    cleanedProjet.affectations = affectationsEnCours.map(a => a.get({ plain: true }));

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

    // Libérer les agents et clôturer les affectations si le projet n'est plus en cours
    if (['termine', 'annule', 'suspendu'].includes(updateData.statut)) {
      await Agent.update({ projet_id: null }, { where: { projet_id: req.params.id } });
      await Affectation.update(
        { statut: 'termine', date_retour: new Date() },
        { where: { projet_id: req.params.id, statut: 'en_cours' } }
      );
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

    // Nettoyage automatique des dépendances pour permettre la suppression
    const { Affectation, Materiel, PvReception, Historique } = require('../models');

    // 1. Détacher les agents du projet
    await Agent.update({ projet_id: null }, { where: { projet_id: req.params.id } });

    // 2. Détacher les affectations du projet
    await Affectation.update({ projet_id: null }, { where: { projet_id: req.params.id } });

    // 3. Détacher les matériels du projet
    await Materiel.update({ id_projet: null }, { where: { id_projet: req.params.id } });

    // 4. Détacher les PV du projet
    await PvReception.update({ projet_id: null }, { where: { projet_id: req.params.id } });

    // 5. Détacher l'historique (pour éviter les erreurs de clé étrangère)
    await Historique.update({ ancien_projet_id: null }, { where: { ancien_projet_id: req.params.id } });
    await Historique.update({ nouvel_projet_id: null }, { where: { nouvel_projet_id: req.params.id } });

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