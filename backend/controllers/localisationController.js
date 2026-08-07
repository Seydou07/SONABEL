// controllers/localisationController.js
const { Localisation, Op } = require('../models');
const { Op: SeqOp } = require('sequelize');

exports.getAll = async (req, res) => {
  try {
    const whereClause = {};
    const uniteId = req.query.unite_id || (req.uniteFilter ? req.uniteFilter.unite_id : null);
    if (uniteId && uniteId !== 'ALL' && uniteId !== 'null' && uniteId !== 'undefined') {
      whereClause.unite_id = uniteId;
    }
    const localisations = await Localisation.findAll({
      where: Object.keys(whereClause).length > 0 ? whereClause : undefined,
      order: [['nom', 'ASC']]
    });
    res.json(localisations);
  } catch (error) {
    console.error('Erreur récupération localisations:', error);
    res.status(500).json({ message: 'Erreur lors de la récupération des localisations' });
  }
};

exports.getById = async (req, res) => {
  try {
    const localisation = await Localisation.findByPk(req.params.id);
    if (!localisation) return res.status(404).json({ message: 'Localisation non trouvée' });
    res.json(localisation);
  } catch (error) {
    console.error('Erreur récupération localisation:', error);
    res.status(500).json({ message: 'Erreur lors de la récupération de la localisation' });
  }
};

exports.create = async (req, res) => {
  try {
    const { nom, adresse, ville, pays, description, unite_id } = req.body;
    if (!nom) return res.status(400).json({ message: 'Le nom est requis' });

    const localisation = await Localisation.create({ nom, adresse, ville, pays, description, unite_id });
    res.status(201).json({ message: 'Localisation créée avec succès', localisation });
  } catch (error) {
    console.error('Erreur création localisation:', error);
    res.status(500).json({ message: 'Erreur lors de la création de la localisation' });
  }
};

exports.update = async (req, res) => {
  try {
    const localisation = await Localisation.findByPk(req.params.id);
    if (!localisation) return res.status(404).json({ message: 'Localisation non trouvée' });

    const { Historique } = require('../models');
    const oldValues = {
      nom: localisation.nom,
      adresse: localisation.adresse,
      ville: localisation.ville,
      pays: localisation.pays
    };

    await localisation.update(req.body);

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
          type_mouvement: 'localisation',
          date_mouvement: new Date(),
          commentaire: `Modification de la localisation: ${localisation.nom}`,
          details: details,
          created_by: req.user?.username || 'system'
        });
      } catch (e) {
        console.error('Erreur Historique:', e);
      }
    }

    res.json({ message: 'Localisation modifiée avec succès', localisation });
  } catch (error) {
    console.error('Erreur modification localisation:', error);
    res.status(500).json({ message: 'Erreur lors de la modification de la localisation' });
  }
};

exports.delete = async (req, res) => {
  try {
    const localisation = await Localisation.findByPk(req.params.id);
    if (!localisation) return res.status(404).json({ message: 'Localisation non trouvée' });

    await localisation.destroy();
    res.json({ message: 'Localisation supprimée avec succès' });
  } catch (error) {
    console.error('Erreur suppression localisation:', error);
    res.status(500).json({ message: 'Erreur lors de la suppression de la localisation' });
  }
};