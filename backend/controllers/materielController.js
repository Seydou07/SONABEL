const { Materiel, TypeMateriel, EtatMateriel, Localisation, Projet, Marque, Affectation, Agent, Historique } = require('../models');

exports.getAllMateriels = async (req, res) => {
  try {
    const queryOptions = {
      include: [
        { model: TypeMateriel, attributes: ['id', 'nom'] },
        { model: EtatMateriel, attributes: ['id', 'libelle'] },
        { model: Localisation, attributes: ['id', 'nom', 'ville'] },
        { model: Projet, attributes: ['id', 'nom'] },
        { model: Marque, attributes: ['id', 'nom'] },
        {
          model: Affectation,
          where: { statut: 'en_cours' },
          required: false,
          include: [
            {
              model: Agent,
              attributes: ['id', 'nom', 'prenom', 'matricule'],
              include: [{ model: Projet, as: 'projet', attributes: ['id', 'nom'] }]
            }
          ]
        }
      ],
      order: [['createdAt', 'DESC']]
    };

    if (req.serviceFilter) {
      queryOptions.where = { service: req.serviceFilter.service };
    }

    const materiels = await Materiel.findAll(queryOptions);
    res.json(materiels);
  } catch (error) {
    console.error('Erreur récupération matériels:', error);
    res.status(500).json({ message: 'Erreur lors de la récupération des matériels' });
  }
};

exports.getMaterielById = async (req, res) => {
  try {
    const materiel = await Materiel.findByPk(req.params.id, {
      include: [
        { model: TypeMateriel, attributes: ['id', 'nom'] },
        { model: EtatMateriel, attributes: ['id', 'libelle'] },
        { model: Localisation, attributes: ['id', 'nom', 'ville'] },
        { model: Projet, attributes: ['id', 'nom'] },
        { model: Marque, attributes: ['id', 'nom'] },
        {
          model: Affectation,
          where: { statut: 'en_cours' },
          required: false,
          include: [
            {
              model: Agent,
              attributes: ['id', 'nom', 'prenom', 'matricule', 'projet_id'],
              include: [{ model: Projet, as: 'projet', attributes: ['id', 'nom'] }]
            }
          ]
        }
      ]
    });
    if (!materiel) {
      return res.status(404).json({ message: 'Matériel non trouvé' });
    }
    res.json(materiel);
  } catch (error) {
    console.error('Erreur récupération matériel:', error);
    res.status(500).json({ message: 'Erreur lors de la récupération du matériel' });
  }
};

exports.createMateriel = async (req, res) => {
  try {
    const { libelle, numero_serie, type_id, etat_id, date_acquisition, valeur, localisation_id, id_projet, marque_id, description } = req.body;

    console.log('--- CREATE MATERIEL REQUEST ---');
    console.log('Body:', JSON.stringify(req.body, null, 2));
    console.log('-------------------------------');

    const materiel = await Materiel.create({
      libelle,
      numero_serie,
      type_id: type_id || null,
      etat_id: etat_id || null,
      date_acquisition: date_acquisition || null,
      valeur: (valeur === '' || valeur === undefined) ? null : valeur,
      localisation_id: localisation_id || null,
      id_projet: id_projet || null,
      marque_id: marque_id || null,
      description: description || null,
      service: req.user.service || null
    });

    // Tracer l'ajout dans l'historique
    try {
      await Historique.create({
        materiel_id: materiel.id,
        type_mouvement: 'materiel',
        date_mouvement: new Date(),
        commentaire: `Ajout du matériel: ${libelle} (${numero_serie || 'sans n° série'})`
      });
    } catch (histError) {
      console.error('Erreur trace historique (non-bloquant):', histError);
    }

    res.status(201).json({
      message: 'Matériel créé avec succès',
      materiel
    });
  } catch (error) {
    console.error('❌ Erreur création matériel:', error);
    res.status(500).json({
      message: 'Erreur lors de la création du matériel',
      details: error.message
    });
  }
};

exports.updateMateriel = async (req, res) => {
  try {
    console.log(`[UPDATE MATERIEL] ID: ${req.params.id}`, req.body);
    const materiel = await Materiel.findByPk(req.params.id);
    if (!materiel) {
      console.warn(`[UPDATE MATERIEL] Material not found: ${req.params.id}`);
      return res.status(404).json({ message: 'Matériel non trouvé' });
    }

    // Capturer les anciennes valeurs
    const oldValues = {
      libelle: materiel.libelle,
      numero_serie: materiel.numero_serie,
      type_id: materiel.type_id,
      etat_id: materiel.etat_id,
      localisation_id: materiel.localisation_id,
      id_projet: materiel.id_projet,
      valeur: materiel.valeur,
      service: materiel.service
    };

    const updateData = { ...req.body };

    // "si un materiel est toujours dans un projet en cour son statu peu pas etre disponible"
    // Vérifier si le matériel est actuellement affecté (statut 'en_cours' dans les affectations)
    if (updateData.etat_id == 1 || updateData.etat_id == "1") { // 1 = Disponible
      const activeAffectation = await Affectation.findOne({
        where: {
          materiel_id: req.params.id,
          statut: 'en_cours'
        }
      });

      if (activeAffectation) {
        console.warn(`[UPDATE MATERIEL] Blocked: Material ${req.params.id} is currently assigned`);
        return res.status(400).json({
          message: 'Impossible de marquer ce matériel comme "Disponible" car il est actuellement affecté à un projet en cours.'
        });
      }
    }
    // Prevent accidental reset of service if not provided in body (unless intended)
    if (updateData.service === undefined) {
      delete updateData.service;
    }

    ['type_id', 'etat_id', 'localisation_id', 'id_projet', 'marque_id', 'date_acquisition', 'valeur'].forEach(key => {
      if (updateData[key] === '' || updateData[key] === undefined) {
        updateData[key] = null;
      }
    });

    await materiel.update(updateData);

    // Calculer les modifications
    const details = {};
    Object.keys(oldValues).forEach(key => {
      const oldVal = oldValues[key];
      const newVal = updateData[key] !== undefined ? updateData[key] : oldVal;
      if (String(oldVal || '') !== String(newVal || '')) {
        details[key] = { ancien: oldVal || '—', nouveau: newVal || '—' };
      }
    });

    // Tracer dans l'historique
    try {
      await Historique.create({
        materiel_id: materiel.id,
        type_mouvement: 'materiel',
        date_mouvement: new Date(),
        commentaire: `Modification du matériel: ${materiel.libelle} (${materiel.numero_serie})`,
        details: Object.keys(details).length > 0 ? details : null
      });
    } catch (histError) {
      console.error('Erreur trace historique (non-bloquant):', histError);
    }

    res.json({
      message: 'Matériel modifié avec succès',
      materiel
    });
  } catch (error) {
    console.error('❌ Erreur modification matériel:', error);
    res.status(500).json({
      message: 'Erreur lors de la modification du matériel',
      details: error.message
    });
  }
};

exports.deleteMateriel = async (req, res) => {
  try {
    const materiel = await Materiel.findByPk(req.params.id);
    if (!materiel) {
      return res.status(404).json({ message: 'Matériel non trouvé' });
    }

    // Créer une trace dans l'historique avant suppression
    try {
      await Historique.create({
        materiel_id: materiel.id,
        type_mouvement: 'materiel',
        date_mouvement: new Date(),
        commentaire: `Suppression du matériel: ${materiel.libelle} (${materiel.numero_serie})`
      });
    } catch (histError) {
      console.error('Erreur trace historique (non-bloquant):', histError);
    }

    await materiel.destroy();

    res.json({ message: 'Matériel supprimé avec succès' });
  } catch (error) {
    console.error('Erreur suppression matériel:', error);
    res.status(500).json({ message: 'Erreur lors de la suppression du matériel' });
  }
};