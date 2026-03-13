const { Affectation, Materiel, Agent, Projet, PvReceptionAffectation, Historique, sequelize } = require('../models');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configuration de multer pour l'upload des PV
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadPath = path.join(__dirname, '../uploads/pv_reception');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'pv-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Seuls les fichiers PDF sont autorisés'), false);
    }
  }
});

exports.getAllAffectations = async (req, res) => {
  try {
    const affectations = await Affectation.findAll({
      include: [
        { model: Materiel, attributes: ['id', 'libelle', 'numero_serie'] },
        {
          model: Agent,
          where: req.serviceFilter || {},
          attributes: ['id', 'nom', 'prenom', 'matricule', 'service'],
          required: req.serviceFilter ? true : false,
          include: [{ model: Projet, as: 'projet', attributes: ['id', 'nom'] }]
        },
        {
          model: Projet,
          as: 'projet',
          attributes: ['id', 'nom'],
          required: false
        },
        {
          model: PvReceptionAffectation,
          as: 'pvReception',
          required: false
        }
      ],
      attributes: ['id', 'agent_id', 'materiel_id', 'date_affectation', 'date_retour', 'commentaire', 'statut', 'pv_reception', 'createdAt', 'updatedAt'],
      order: [['createdAt', 'DESC']]
    });

    // Construire les URLs pour les PV et nettoyer les objets
    const cleanedAffectations = affectations.map(aff => {
      try {
        const plainAffectation = aff.get({ plain: true });

        // Ajouter l'URL du PV si disponible avec vérification de sécurité
        if (plainAffectation.pvReception && Array.isArray(plainAffectation.pvReception) && plainAffectation.pvReception.length > 0) {
          const fileName = plainAffectation.pvReception[0].nom_fichier;
          if (fileName) {
            plainAffectation.pv_reception = `http://localhost:3001/uploads/pv_reception/${fileName}`;
          }
        }

        // Supprimer l'objet pvReception pour éviter les données en double
        delete plainAffectation.pvReception;

        return plainAffectation;
      } catch (mapError) {
        console.error('Erreur mapping affectation:', mapError);
        return aff.get({ plain: true });
      }
    });

    res.json(cleanedAffectations);
  } catch (error) {
    console.error('❌ Erreur récupération affectations:', error);
    res.status(500).json({
      message: 'Erreur lors de la récupération des affectations',
      error: error.message
    });
  }
};

exports.getAffectationById = async (req, res) => {
  try {
    const affectation = await Affectation.findByPk(req.params.id, {
      include: [
        { model: Materiel, attributes: ['id', 'libelle', 'numero_serie'] },
        { model: Agent, attributes: ['id', 'nom', 'prenom', 'matricule'] },
        { model: Projet, as: 'projet', attributes: ['id', 'nom'] }
      ],
      attributes: ['id', 'agent_id', 'materiel_id', 'projet_id', 'date_affectation', 'date_retour', 'commentaire', 'statut', 'pv_reception', 'createdAt', 'updatedAt']
    });
    if (!affectation) {
      return res.status(404).json({ message: 'Affectation non trouvée' });
    }

    // Nettoyer l'objet Sequelize
    const cleanedAffectation = affectation.get({ plain: true });
    res.json(cleanedAffectation);
  } catch (error) {
    console.error('Erreur récupération affectation:', error);
    res.status(500).json({ message: 'Erreur lors de la récupération de l\'affectation' });
  }
};

exports.createAffectation = async (req, res) => {
  try {
    const { materiel_id, agent_id, projet_id, date_affectation, date_retour, commentaire } = req.body;

    console.log('Création affectation - Données reçues:', { materiel_id, agent_id, projet_id, date_affectation, date_retour, commentaire });

    // Vérifier si le matériel est au statut 'Disponible' (etat_id = 1)
    const materiel = await Materiel.findByPk(materiel_id);
    if (!materiel) {
      return res.status(404).json({ message: 'Matériel non trouvé' });
    }

    if (materiel.etat_id != 1 && materiel.etat_id != "1") {
      return res.status(400).json({
        message: `Ce matériel n'est pas disponible (État actuel ID: ${materiel.etat_id}).`
      });
    }

    // Vérifier si le matériel est déjà affecté (statut 'en_cours')
    const existingAffectation = await Affectation.findOne({
      where: {
        materiel_id: parseInt(materiel_id),
        statut: 'en_cours'
      },
      include: [{ model: Agent, attributes: ['nom', 'prenom'] }]
    });

    if (existingAffectation) {
      return res.status(400).json({
        message: `Ce matériel est déjà affecté à ${existingAffectation.Agent?.nom || 'un agent'} ${existingAffectation.Agent?.prenom || ''}. Veuillez d'abord terminer l'affectation actuelle.`
      });
    }

    const affectation = await Affectation.create({
      materiel_id: parseInt(materiel_id) || null,
      agent_id: parseInt(agent_id) || null,
      projet_id: parseInt(projet_id) || null,
      date_affectation,
      date_retour: date_retour || null,
      commentaire: commentaire || '',
      statut: 'en_cours',
      created_by: req.user?.username || 'system'
    });

    // Mettre à jour le statut du matériel à 'Affecté' (ID 2) et enlever la localisation (magasin)
    await materiel.update({
      etat_id: 2,
      localisation_id: null
    });

    console.log('Affectation créée (brute):', JSON.stringify(affectation, null, 2));

    // Si un fichier PV a été uploadé, l'enregistrer dans PvReceptionAffectation
    let pvReceptionUrl = null;
    if (req.file) {
      const pvReception = await PvReceptionAffectation.create({
        affectation_id: affectation.id,
        nom_fichier: req.file.filename,
        chemin_fichier: req.file.path,
        taille_fichier: req.file.size,
        type_mime: req.file.mimetype
      });

      pvReceptionUrl = `http://localhost:3001/uploads/pv_reception/${req.file.filename}`;
      console.log('PV de réception enregistré:', pvReception);
    }

    // Récupérer l'affectation créée avec les includes
    const createdAffectation = await Affectation.findByPk(affectation.id, {
      include: [
        { model: Materiel, attributes: ['id', 'libelle', 'numero_serie'] },
        {
          model: Agent,
          attributes: ['id', 'nom', 'prenom', 'matricule'],
          include: [{ model: Projet, as: 'projet', attributes: ['id', 'nom'] }]
        },
        {
          model: PvReceptionAffectation,
          as: 'pvReception',
          required: false
        }
      ],
      attributes: ['id', 'agent_id', 'materiel_id', 'date_affectation', 'date_retour', 'commentaire', 'statut', 'pv_reception', 'createdAt', 'updatedAt']
    });

    // Nettoyer et ajouter l'URL du PV
    const cleanedAffectation = createdAffectation.get({ plain: true });
    cleanedAffectation.pv_reception = pvReceptionUrl;
    delete cleanedAffectation.pvReception;

    // Créer une trace dans l'historique
    try {
      await Historique.create({
        materiel_id: cleanedAffectation.materiel_id,
        nouvel_agent_id: cleanedAffectation.agent_id,
        nouvel_projet_id: cleanedAffectation.Agent?.projet?.id || null,
        type_mouvement: 'affectation',
        date_mouvement: new Date(),
        commentaire: `Affectation de ${cleanedAffectation.Materiel.libelle} à ${cleanedAffectation.Agent.nom} ${cleanedAffectation.Agent.prenom}`
      });
    } catch (histError) {
      console.error('Erreur trace historique (non-bloquant):', histError);
    }

    console.log('Affectation créée (avec includes):', JSON.stringify(cleanedAffectation, null, 2));

    res.status(201).json({
      message: 'Affectation créée avec succès',
      affectation: cleanedAffectation
    });
  } catch (error) {
    console.error('Erreur création affectation:', error);
    console.error('Stack trace:', error.stack);
    res.status(500).json({ message: 'Erreur lors de la création de l\'affectation', error: error.message });
  }
};

exports.updateAffectation = async (req, res) => {
  try {
    console.log(`[UPDATE AFFECTATION] ID: ${req.params.id}`, req.body);
    const affectation = await Affectation.findByPk(req.params.id);
    if (!affectation) {
      console.warn(`[UPDATE AFFECTATION] Affectation not found: ${req.params.id}`);
      return res.status(404).json({ message: 'Affectation non trouvée' });
    }

    // Logic for project status based on user request:
    // "si un materiel est toujours dans un projet en cour son statu peu pas etre disponible"
    // This part is handled by the overall status of the material, but let's ensure
    // we log what's happening.

    await affectation.update(req.body);
    console.log('[UPDATE AFFECTATION] Updated successfully');

    // Récupérer l'affectation mise à jour avec les includes
    const updatedAffectation = await Affectation.findByPk(req.params.id, {
      include: [
        { model: Materiel, attributes: ['id', 'libelle', 'numero_serie'] },
        { model: Agent, attributes: ['id', 'nom', 'prenom', 'matricule'] },
        { model: Projet, as: 'projet', attributes: ['id', 'nom'] }
      ]
    });

    const cleanedAffectation = updatedAffectation.get({ plain: true });

    res.json({
      message: 'Affectation modifiée avec succès',
      affectation: cleanedAffectation
    });
  } catch (error) {
    console.error('[UPDATE AFFECTATION] ERROR:', error);
    res.status(500).json({
      message: 'Erreur lors de la modification de l\'affectation',
      error: error.message
    });
  }
};

exports.deleteAffectation = async (req, res) => {
  try {
    const affectation = await Affectation.findByPk(req.params.id, {
      include: [
        { model: Materiel, attributes: ['id', 'libelle', 'numero_serie'] },
        { model: Agent, attributes: ['id', 'nom', 'prenom'] }
      ]
    });

    if (!affectation) {
      return res.status(404).json({ message: 'Affectation non trouvée' });
    }

    const materiel_id = affectation.materiel_id;
    const agent_id = affectation.agent_id;
    const materiel_libelle = affectation.Materiel?.libelle || 'matériel';
    const agent_fullname = affectation.Agent ? `${affectation.Agent.nom} ${affectation.Agent.prenom}` : '';

    // Remettre le matériel en 'Disponible' (ID 1)
    if (affectation.materiel_id) {
      await Materiel.update(
        { etat_id: 1 },
        { where: { id: affectation.materiel_id } }
      );
    }

    // Tracer la suppression/retour dans l'historique
    try {
      await Historique.create({
        materiel_id: materiel_id,
        ancien_agent_id: agent_id,
        type_mouvement: 'suppression_affectation',
        date_mouvement: new Date(),
        commentaire: `Suppression de l'affectation: ${materiel_libelle} (était chez ${agent_fullname}). Matériel remis en disponible.`
      });
    } catch (histError) {
      console.error('Erreur trace historique (non-bloquant):', histError);
    }

    // Suppression RÉELLE de l'affectation
    await affectation.destroy();

    res.json({ message: 'Affectation supprimée et matériel remis en stock avec succès' });
  } catch (error) {
    console.error('Erreur suppression affectation:', error);
    res.status(500).json({ message: 'Erreur lors de la suppression de l\'affectation' });
  }
};