// controllers/pvController.js
const { PvReception, Projet, Agent } = require('../models');
const { Op } = require('sequelize');
const path = require('path');
const fs = require('fs');

// Helper pour trouver ou créer une entité (Type, Marque, Localisation, Etat, Agent, Projet)
const findOrCreateEntity = async (Model, value, field = 'nom') => {
  if (!value) return null;
  if (!isNaN(value) && value !== '') return parseInt(value);
  
  try {
    const where = { [field]: value.trim() };
    const [entity] = await Model.findOrCreate({
      where,
      defaults: field === 'nom' && Model.name === 'Agent' ? { matricule: `TEMP-${Date.now()}` } : {}
    });
    return entity.id;
  } catch (error) {
    console.error(`Erreur findOrCreateEntity pour ${Model.name}:`, error);
    return null;
  }
};

// Récupérer tous les PV
exports.getAll = async (req, res) => {
  try {
    let whereClause = req.serviceFilter || {};
    
    // Si on demande spécifiquement SONABEL, on inclut aussi les anciens PV (service is null)
    if (whereClause.service === 'SONABEL') {
      whereClause = {
        [Op.or]: [
          { service: 'SONABEL' },
          { service: null }
        ]
      };
    }

    const pvs = await PvReception.findAll({
      where: whereClause,
      include: [
        { model: Projet, as: 'projet', attributes: ['id', 'nom', 'service'] },
        { model: Agent, attributes: ['id', 'nom', 'prenom', 'matricule', 'service'] }
      ],
      order: [['date_reception', 'DESC']]
    });
    res.json(pvs);
  } catch (error) {
    console.error('Erreur récupération PV:', error);
    res.status(500).json({ message: 'Erreur lors de la récupération des PV' });
  }
};

// Récupérer un PV par ID
exports.getById = async (req, res) => {
  try {
    const pv = await PvReception.findByPk(req.params.id, {
      include: [
        { model: Projet, as: 'projet', attributes: ['id', 'nom'] },
        { model: Agent, attributes: ['id', 'nom', 'prenom', 'matricule'] }
      ]
    });
    if (!pv) {
      return res.status(404).json({ message: 'PV non trouvé' });
    }
    res.json(pv);
  } catch (error) {
    console.error('Erreur récupération PV:', error);
    res.status(500).json({ message: 'Erreur lors de la récupération du PV' });
  }
};

// Créer un PV avec upload de fichier
exports.create = async (req, res) => {
  try {
    const { numero_marche, objet, date_reception, lieu, observations, projet_id, agent_id, service } = req.body;

    // Déterminer si projet_id/agent_id sont des IDs numériques ou des noms
    const finalProjetId = (!isNaN(projet_id) && projet_id !== '') ? parseInt(projet_id) : null;
    const finalProjetNom = finalProjetId ? null : projet_id;

    const finalAgentId = (!isNaN(agent_id) && agent_id !== '') ? parseInt(agent_id) : null;
    const finalAgentNom = finalAgentId ? null : agent_id;

    const fichier = req.file ? req.file.filename : null;
    const fichier_original = req.file ? req.file.originalname : null;

    const pv = await PvReception.create({
      numero_marche,
      objet,
      date_reception,
      lieu: lieu || null,
      observations: observations || null,
      fichier,
      fichier_original,
      projet_id: finalProjetId,
      projet_nom: finalProjetNom,
      agent_id: finalAgentId,
      agent_nom: finalAgentNom,
      service: service || (req.user ? req.user.service : 'SONABEL')
    });

    // Recharger avec les relations
    const pvWithRelations = await PvReception.findByPk(pv.id, {
      include: [
        { model: Projet, as: 'projet', attributes: ['id', 'nom'] },
        { model: Agent, attributes: ['id', 'nom', 'prenom', 'matricule'] }
      ]
    });

    res.status(201).json({
      message: 'PV créé avec succès',
      pv: pvWithRelations
    });
  } catch (error) {
    console.error('Erreur création PV:', error);
    res.status(500).json({ message: 'Erreur lors de la création du PV', details: error.message });
  }
};

// Modifier un PV
exports.update = async (req, res) => {
  try {
    const pv = await PvReception.findByPk(req.params.id);
    if (!pv) {
      return res.status(404).json({ message: 'PV non trouvé' });
    }

    const { numero_marche, objet, date_reception, lieu, observations, projet_id, agent_id, service } = req.body;

    const finalProjetId = projet_id !== undefined ? ((!isNaN(projet_id) && projet_id !== '') ? parseInt(projet_id) : null) : pv.projet_id;
    const finalProjetNom = projet_id !== undefined ? (finalProjetId ? null : projet_id) : pv.projet_nom;

    const finalAgentId = agent_id !== undefined ? ((!isNaN(agent_id) && agent_id !== '') ? parseInt(agent_id) : null) : pv.agent_id;
    const finalAgentNom = agent_id !== undefined ? (finalAgentId ? null : agent_id) : pv.agent_nom;

    const updateData = {
      numero_marche: numero_marche || pv.numero_marche,
      objet: objet || pv.objet,
      date_reception: date_reception || pv.date_reception,
      lieu: lieu !== undefined ? (lieu || null) : pv.lieu,
      observations: observations !== undefined ? (observations || null) : pv.observations,
      projet_id: finalProjetId,
      projet_nom: finalProjetNom,
      agent_id: finalAgentId,
      agent_nom: finalAgentNom,
      service: service !== undefined ? service : pv.service
    };

    // Si un nouveau fichier est uploadé, supprimer l'ancien
    if (req.file) {
      if (pv.fichier) {
        const oldFilePath = path.join(__dirname, '../uploads/pv', pv.fichier);
        if (fs.existsSync(oldFilePath)) {
          fs.unlinkSync(oldFilePath);
        }
      }
      updateData.fichier = req.file.filename;
      updateData.fichier_original = req.file.originalname;
    }

    await pv.update(updateData);

    // Recharger avec les relations
    const pvWithRelations = await PvReception.findByPk(pv.id, {
      include: [
        { model: Projet, as: 'projet', attributes: ['id', 'nom'] },
        { model: Agent, attributes: ['id', 'nom', 'prenom', 'matricule'] }
      ]
    });

    res.json({
      message: 'PV modifié avec succès',
      pv: pvWithRelations
    });
  } catch (error) {
    console.error('Erreur modification PV:', error);
    res.status(500).json({ message: 'Erreur lors de la modification du PV', details: error.message });
  }
};

// Supprimer un PV (et son fichier)
exports.delete = async (req, res) => {
  try {
    const pv = await PvReception.findByPk(req.params.id);
    if (!pv) {
      return res.status(404).json({ message: 'PV non trouvé' });
    }

    // Supprimer le fichier associé s'il existe
    if (pv.fichier) {
      const filePath = path.join(__dirname, '../uploads/pv', pv.fichier);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    await pv.destroy();

    res.json({ message: 'PV supprimé avec succès' });
  } catch (error) {
    console.error('Erreur suppression PV:', error);
    res.status(500).json({ message: 'Erreur lors de la suppression du PV' });
  }
};

// Télécharger le fichier d'un PV
exports.downloadFile = async (req, res) => {
  try {
    const pv = await PvReception.findByPk(req.params.id);
    if (!pv || !pv.fichier) {
      return res.status(404).json({ message: 'Fichier non trouvé' });
    }

    const filePath = path.join(__dirname, '../uploads/pv', pv.fichier);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'Fichier non trouvé sur le serveur' });
    }

    // Utiliser le nom original pour le téléchargement
    const downloadName = pv.fichier_original || pv.fichier;
    res.download(filePath, downloadName);
  } catch (error) {
    console.error('Erreur téléchargement fichier:', error);
    res.status(500).json({ message: 'Erreur lors du téléchargement du fichier' });
  }
};

// Consulter le fichier d'un PV (inline dans le navigateur)
exports.viewFile = async (req, res) => {
  try {
    const pv = await PvReception.findByPk(req.params.id);
    if (!pv || !pv.fichier) {
      return res.status(404).json({ message: 'Fichier non trouvé' });
    }

    const filePath = path.join(__dirname, '../uploads/pv', pv.fichier);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'Fichier non trouvé sur le serveur' });
    }

    const ext = path.extname(pv.fichier).toLowerCase();
    const mimeTypes = {
      '.pdf': 'application/pdf',
      '.doc': 'application/msword',
      '.docx': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png'
    };

    res.setHeader('Content-Type', mimeTypes[ext] || 'application/octet-stream');
    res.setHeader('Content-Disposition', `inline; filename="${pv.fichier_original || pv.fichier}"`);
    fs.createReadStream(filePath).pipe(res);
  } catch (error) {
    console.error('Erreur consultation fichier:', error);
    res.status(500).json({ message: 'Erreur lors de la consultation du fichier' });
  }
};