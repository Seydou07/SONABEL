const { Unite } = require('../models');
const { Op } = require('sequelize');

exports.getAll = async (req, res) => {
  try {
    const unites = await Unite.findAll({
      include: [
        { model: Unite, as: 'parent', attributes: ['id', 'nom', 'sigle'] },
        { model: Unite, as: 'sousUnites', attributes: ['id', 'nom', 'sigle', 'code'] }
      ],
      order: [['nom', 'ASC']]
    });
    res.json(unites);
  } catch (error) {
    console.error('Erreur récupération unités:', error);
    res.status(500).json({ message: 'Erreur lors de la récupération des unités' });
  }
};

exports.getById = async (req, res) => {
  try {
    const unite = await Unite.findByPk(req.params.id, {
      include: [
        { model: Unite, as: 'parent', attributes: ['id', 'nom', 'sigle'] },
        { model: Unite, as: 'sousUnites', attributes: ['id', 'nom', 'sigle', 'code'] }
      ]
    });
    if (!unite) {
      return res.status(404).json({ message: 'Unité non trouvée' });
    }
    res.json(unite);
  } catch (error) {
    console.error('Erreur récupération unité:', error);
    res.status(500).json({ message: 'Erreur lors de la récupération de l\'unité' });
  }
};

exports.create = async (req, res) => {
  try {
    const { code, nom, sigle, description, type_unite, sous_unites_ids } = req.body;

    if (!code || !nom) {
      return res.status(400).json({ message: 'Le code et le nom sont requis' });
    }

    const unite = await Unite.create({ code, nom, sigle, description, type_unite });

    if (sous_unites_ids && Array.isArray(sous_unites_ids) && sous_unites_ids.length > 0) {
      await Unite.update(
        { parent_id: unite.id },
        { where: { id: { [Op.in]: sous_unites_ids } } }
      );
    }

    const result = await Unite.findByPk(unite.id, {
      include: [
        { model: Unite, as: 'parent', attributes: ['id', 'nom', 'sigle'] },
        { model: Unite, as: 'sousUnites', attributes: ['id', 'nom', 'sigle', 'code'] }
      ]
    });

    res.status(201).json({
      message: 'Unité créée avec succès',
      unite: result
    });
  } catch (error) {
    console.error('Erreur création unité:', error);
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ message: 'Ce code existe déjà' });
    }
    res.status(500).json({ message: 'Erreur lors de la création de l\'unité' });
  }
};

exports.update = async (req, res) => {
  try {
    const unite = await Unite.findByPk(req.params.id);
    if (!unite) {
      return res.status(404).json({ message: 'Unité non trouvée' });
    }

    const { code, nom, sigle, description, type_unite, sous_unites_ids } = req.body;
    await unite.update({ code, nom, sigle, description, type_unite });

    if (sous_unites_ids && Array.isArray(sous_unites_ids)) {
      await Unite.update(
        { parent_id: null },
        { where: { parent_id: unite.id, id: { [Op.notIn]: sous_unites_ids } } }
      );

      if (sous_unites_ids.length > 0) {
        await Unite.update(
          { parent_id: unite.id },
          { where: { id: { [Op.in]: sous_unites_ids } } }
        );
      }
    }

    const result = await Unite.findByPk(unite.id, {
      include: [
        { model: Unite, as: 'parent', attributes: ['id', 'nom', 'sigle'] },
        { model: Unite, as: 'sousUnites', attributes: ['id', 'nom', 'sigle', 'code'] }
      ]
    });

    res.json({
      message: 'Unité modifiée avec succès',
      unite: result
    });
  } catch (error) {
    console.error('Erreur modification unité:', error);
    res.status(500).json({ message: 'Erreur lors de la modification de l\'unité' });
  }
};

exports.delete = async (req, res) => {
  try {
    const unite = await Unite.findByPk(req.params.id);
    if (!unite) {
      return res.status(404).json({ message: 'Unité non trouvée' });
    }

    await Unite.update(
      { parent_id: null },
      { where: { parent_id: unite.id } }
    );

    await unite.destroy();
    res.json({ message: 'Unité supprimée avec succès' });
  } catch (error) {
    console.error('Erreur suppression unité:', error);
    res.status(500).json({ message: 'Erreur lors de la suppression de l\'unité' });
  }
};
