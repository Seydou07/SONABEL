// controllers/projetController.js
const { Projet, Agent, AffectationAgent, Historique, Affectation, Materiel, EtatMateriel } = require('../models');

// Récupérer tous les projets
exports.getAllProjets = async (req, res) => {
  try {
    const queryOptions = {
      order: [['createdAt', 'DESC']],
      include: [
        { model: Agent, as: 'agents', attributes: ['id', 'nom', 'prenom', 'matricule'] },
        { model: Agent, as: 'agentsAffectes', attributes: ['id', 'nom', 'prenom', 'matricule'], through: { attributes: [] } }
      ]
    };

    if (req.projectFilter) {
      queryOptions.where = { id: req.projectFilter.projet_id };
    }
    const uniteId = req.query.unite_id || (req.uniteFilter ? req.uniteFilter.unite_id : null);
    if (uniteId && uniteId !== 'ALL' && uniteId !== 'null' && uniteId !== 'undefined') {
      queryOptions.where = { ...queryOptions.where, unite_id: uniteId };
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
    if (req.projectFilter) {
      // If user is restricted to a project, they can only see that project
      if (req.projectFilter.projet_id != req.params.id) {
        return res.status(403).json({ message: 'Accès non autorisé à ce projet' });
      }
    }
    
    const projet = await Projet.findOne({ where });
    if (!projet) return res.status(404).json({ message: 'Projet non trouvé' });

    // Agents affectés à ce projet (via legacy projet_id ET via AffectationAgent)
    const agentsLegacy = await Agent.findAll({
      where: { projet_id: req.params.id },
      attributes: ['id', 'nom', 'prenom', 'matricule', 'email', 'telephone']
    });
    const agentsMulti = await AffectationAgent.findAll({
      where: { projet_id: req.params.id },
      include: [{ model: Agent, attributes: ['id', 'nom', 'prenom', 'matricule', 'email', 'telephone'] }]
    });
    // Fusionner les deux listes (éviter les doublons)
    const agentMap = new Map();
    agentsLegacy.forEach(a => agentMap.set(a.id, a.get({ plain: true })));
    agentsMulti.forEach(aa => {
      if (aa.Agent && !agentMap.has(aa.Agent.id)) {
        agentMap.set(aa.Agent.id, aa.Agent.get ? aa.Agent.get({ plain: true }) : aa.Agent);
      }
    });
    const agents = Array.from(agentMap.values());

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
    const { nom, description, date_debut, date_fin, statut, budget, unite_id } = req.body;

    const projet = await Projet.create({
      nom,
      description,
      date_debut,
      date_fin,
      statut: statut || 'en_cours',
      budget,
      unite_id: unite_id || null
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
  const t = await require('../config/database').transaction();
  try {
    const id = req.params.id;
    const projet = await Projet.findByPk(id);
    if (!projet) {
      return res.status(404).json({ message: 'Projet non trouvé' });
    }

    console.log(`[DELETE] Nettoyage pour le projet ID: ${id} (${projet.nom})`);

    const { Affectation, Materiel, PvReception, Historique, User, AffectationAgent } = require('../models');

    // 1. Détacher les agents du projet (Projet principal de l'agent)
    await Agent.update({ projet_id: null }, { where: { projet_id: id }, transaction: t });
    console.log(' - Agents détachés');

    // 2. Détacher les affectations du projet
    await Affectation.update({ projet_id: null }, { where: { projet_id: id }, transaction: t });
    console.log(' - Affectations détachées');

    // 3. Détacher les matériels du projet
    await Materiel.update({ id_projet: null }, { where: { id_projet: id }, transaction: t });
    console.log(' - Matériels détachés');

    // 4. Détacher les PV du projet
    await PvReception.update({ projet_id: null }, { where: { projet_id: id }, transaction: t });
    console.log(' - PV détachés');

    // 5. Supprimer les affectations historiques agents/projets (obligatoire car projet_id non-null)
    if (AffectationAgent) {
      await AffectationAgent.destroy({ where: { projet_id: id }, transaction: t });
      console.log(' - AffectationAgents supprimés');
    }

    // 6. Détacher l'historique des mouvements
    await Historique.update({ ancien_projet_id: null }, { where: { ancien_projet_id: id }, transaction: t });
    await Historique.update({ nouvel_projet_id: null }, { where: { nouvel_projet_id: id }, transaction: t });
    console.log(' - Historique détaché');

    // 7. Détacher les utilisateurs restreints à ce projet
    await User.update({ projet_id: null }, { where: { projet_id: id }, transaction: t });
    console.log(' - Utilisateurs détachés');

    // Créer une trace finale dans l'historique (sans projet_id)
    try {
      await Historique.create({
        type_mouvement: 'projet_delete',
        date_mouvement: new Date(),
        commentaire: `Suppression définitive du projet: ${projet.nom} (ID: ${id})`
      }, { transaction: t });
    } catch (histError) {
      console.error('Erreur trace historique delete (non-bloquant):', histError);
    }

    await projet.destroy({ transaction: t });
    await t.commit();
    console.log('✅ Projet supprimé avec succès');
    res.json({ message: 'Projet supprimé avec succès' });
  } catch (error) {
    await t.rollback();
    console.error('❌ Erreur suppression projet:', error);
    res.status(500).json({ 
      message: 'Erreur lors de la suppression du projet',
      details: error.message,
      stack: error.stack
    });
  }
};