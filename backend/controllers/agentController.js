// controllers/agentController.js
const { Agent, Fonction, Projet, AffectationAgent, Historique, Affectation, Materiel, EtatMateriel, Marque, TypeMateriel } = require('../models');

// Récupérer tous les agents
exports.getAllAgents = async (req, res) => {
  try {
    const agents = await Agent.findAll({
      where: req.serviceFilter || {},
      include: [
        { model: Fonction, attributes: ['id', 'nom'] },
        {
          model: Projet,
          as: 'projet',
          attributes: ['id', 'nom', 'statut', 'date_debut', 'date_fin']
        },
        {
          model: Affectation,
          where: { statut: 'en_cours' },
          required: false,
          include: [
            { 
              model: Materiel, 
              include: [
                { model: Marque, attributes: ['id', 'nom'] },
                { model: TypeMateriel, attributes: ['id', 'nom'] },
                { model: EtatMateriel, attributes: ['id', 'libelle', 'couleur'] }
              ]
            }
          ]
        }
      ],
      order: [['createdAt', 'DESC']]
    });

    res.json(agents);
  } catch (error) {
    console.error('[GET ALL AGENTS] ERROR:', error);
    res.status(500).json({ message: 'Erreur lors de la récupération des agents', error: error.message });
  }
};

// Récupérer un agent par ID — AVEC MATÉRIELS + PROJETS DYNAMIQUES
exports.getAgentById = async (req, res) => {
  try {
    const where = { id: req.params.id };
    if (req.serviceFilter) {
      Object.assign(where, req.serviceFilter);
    }

    const agent = await Agent.findOne({
      where,
      include: [
        { model: Fonction, attributes: ['id', 'nom'] },
        { model: Projet, as: 'projet', attributes: ['id', 'nom', 'statut', 'date_debut', 'date_fin'] },
        {
          model: Affectation,
          where: { statut: 'en_cours' },
          required: false,
          include: [
            { 
              model: Materiel, 
              include: [
                { model: Marque, attributes: ['id', 'nom'] },
                { model: TypeMateriel, attributes: ['id', 'nom'] },
                { model: EtatMateriel, attributes: ['id', 'libelle', 'couleur'] }
              ]
            },
            { model: Projet, as: 'projet', attributes: ['id', 'nom', 'statut', 'date_debut', 'date_fin'], required: false },
            { model: EtatMateriel, as: 'etatSortie', attributes: ['id', 'libelle', 'couleur'], required: false }
          ]
        }
      ]
    });

    if (!agent) return res.status(404).json({ message: 'Agent non trouvé' });
    res.json(agent);
  } catch (error) {
    console.error('Erreur récupération agent:', error);
    res.status(500).json({ message: 'Erreur lors de la récupération de l\'agent' });
  }
};

// Créer un agent
exports.createAgent = async (req, res) => {
  try {
    const { matricule, nom, prenom, date_naissance, telephone, email, fonction, projet_id, projets } = req.body;

    // Validation des champs requis
    if (!matricule || !nom) {
      return res.status(400).json({
        message: 'Le matricule et le nom sont requis'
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

    const fonctionId = await findOrCreateEntity(Fonction, fonction);

    // Créer l'agent
    const agent = await Agent.create({
      matricule: matricule.trim(),
      nom: nom.trim(),
      prenom: prenom ? prenom.trim() : null,
      date_naissance: date_naissance || null,
      telephone: telephone ? telephone.trim() : null,
      email: email ? email.trim() : null,
      fonction_id: fonctionId,
      projet_id: projet_id || null,
      service: req.body.service ? req.body.service.trim() : null
    });

    // Ajouter les projets multiples si fournis
    if (projets && Array.isArray(projets) && projets.length > 0) {
      await agent.addProjets(projets);
    }

    // Récupérer l'agent avec ses relations
    const agentWithRelations = await Agent.findByPk(agent.id, {
      include: [
        { model: Fonction, attributes: ['id', 'nom'] },
        { model: Projet, as: 'projet' }
      ]
    });

    // Tracer l'ajout dans l'historique
    try {
      await Historique.create({
        type_mouvement: 'agent',
        nouvel_agent_id: agent.id,
        date_mouvement: new Date(),
        commentaire: `Ajout de l'agent: ${nom} ${prenom || ''} (${matricule})`
      });
    } catch (histError) {
      console.error('Erreur trace historique (non-bloquant):', histError);
    }

    console.log('[CREATE AGENT] Success:', agent.id);
    res.status(201).json({
      message: 'Agent créé avec succès',
      agent: agentWithRelations
    });
  } catch (error) {
    console.error('[CREATE AGENT] ERROR:', error);

    let errorMessage = 'Erreur lors de la création de l\'agent';
    if (error.name === 'SequelizeUniqueConstraintError') {
      errorMessage = 'Ce matricule existe déjà';
    }

    res.status(500).json({
      message: errorMessage,
      error: error.message
    });
  }
};

// Modifier un agent
exports.updateAgent = async (req, res) => {
  try {
    const agent = await Agent.findByPk(req.params.id, {
      include: [{ model: Fonction, attributes: ['id', 'nom'] }]
    });
    if (!agent) {
      return res.status(404).json({ message: 'Agent non trouvé' });
    }

    // Capturer les anciennes valeurs AVANT la modification
    const oldValues = {
      matricule: agent.matricule,
      nom: agent.nom,
      prenom: agent.prenom,
      telephone: agent.telephone,
      email: agent.email,
      fonction: agent.Fonction?.nom || null,
      projet_id: agent.projet_id
    };

    const { matricule, nom, prenom, date_naissance, telephone, email, fonction, projet_id, projets } = req.body;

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

    const fonctionId = await findOrCreateEntity(Fonction, fonction) || agent.fonction_id;

    // Mettre à jour l'agent
    await agent.update({
      matricule,
      nom,
      prenom: prenom || null,
      date_naissance: date_naissance || null,
      telephone: telephone || null,
      email: email || null,
      fonction_id: fonctionId,
      projet_id: projet_id || null,
      service: req.body.service || null
    });

    // Calculer les détails des modifications
    const newValues = { matricule, nom, prenom, telephone, email, fonction: fonction || null, projet_id: projet_id || null };
    const details = {};
    Object.keys(oldValues).forEach(key => {
      const oldVal = oldValues[key] || '';
      const newVal = newValues[key] || '';
      if (String(oldVal) !== String(newVal)) {
        details[key] = { ancien: oldVal || '—', nouveau: newVal || '—' };
      }
    });

    // Tracer dans l'historique avec les détails
    try {
      await Historique.create({
        type_mouvement: 'agent',
        nouvel_agent_id: agent.id,
        date_mouvement: new Date(),
        commentaire: `Modification de l'agent: ${nom} ${prenom || ''} (${matricule})`,
        details: Object.keys(details).length > 0 ? details : null
      });
    } catch (histError) {
      console.error('Erreur trace historique (non-bloquant):', histError);
    }

    // Mettre à jour les projets multiples
    if (projets && Array.isArray(projets)) {
      await agent.setProjets(projets);
    }

    // Récupérer l'agent avec ses relations
    const updatedAgent = await Agent.findByPk(agent.id, {
      include: [
        { model: Fonction, attributes: ['id', 'nom'] },
        { model: Projet, as: 'projet' }
      ]
    });

    res.json({
      message: 'Agent modifié avec succès',
      agent: updatedAgent
    });
  } catch (error) {
    console.error('Erreur modification agent:', error);
    res.status(500).json({ message: 'Erreur lors de la modification de l\'agent' });
  }
};

// Supprimer un agent
exports.deleteAgent = async (req, res) => {
  try {
    const agent = await Agent.findByPk(req.params.id);
    if (!agent) {
      return res.status(404).json({ message: 'Agent non trouvé' });
    }

    // Nettoyage des références dans les autres tables avant suppression pour éviter les erreurs FK
    const { Affectation, PvReception, Historique } = require('../models');
    
    // 1. Détacher les affectations de cet agent
    await Affectation.update({ agent_id: null }, { where: { agent_id: req.params.id } });
    
    // 2. Détacher les PV de cet agent
    await PvReception.update({ agent_id: null }, { where: { agent_id: req.params.id } });

    // 3. Détacher l'historique
    await Historique.update({ ancien_agent_id: null }, { where: { ancien_agent_id: req.params.id } });
    await Historique.update({ nouvel_agent_id: null }, { where: { nouvel_agent_id: req.params.id } });

    // Créer une trace dans l'historique avant de supprimer
    try {
      await Historique.create({
        type_mouvement: 'agent',
        date_mouvement: new Date(),
        commentaire: `Suppression de l'agent: ${agent.nom} ${agent.prenom || ''} (${agent.matricule})`
      });
    } catch (histError) {
      console.error('Erreur trace historique (non-bloquant):', histError);
    }

    await agent.destroy();
    res.json({ message: 'Agent supprimé avec succès' });
  } catch (error) {
    console.error('Erreur suppression agent:', error);
    res.status(500).json({ message: 'Erreur lors de la suppression de l\'agent' });
  }
};
