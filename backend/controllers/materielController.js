const { Materiel, TypeMateriel, EtatMateriel, Localisation, Projet, Marque, Affectation, Agent, Historique } = require('../models');
const { Op } = require('sequelize');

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

exports.getAllMateriels = async (req, res) => {
  try {
    // Filtre par Projet (via query string ou middleware filterByProject)
    const projetId = req.query.projet_id || (req.projectFilter ? req.projectFilter.projet_id : null);
    const shouldFilter = projetId && projetId !== 'ALL' && projetId !== 'null' && projetId !== 'undefined';
    const uniteId = req.query.unite_id || (req.uniteFilter ? req.uniteFilter.unite_id : null);
    const shouldFilterUnite = uniteId && uniteId !== 'ALL' && uniteId !== 'null' && uniteId !== 'undefined';

    // On récupère TOUS les matériels avec leurs relations
    const materiels = await Materiel.findAll({
      include: [
        { model: TypeMateriel, attributes: ['id', 'nom'] },
        { model: Localisation, attributes: ['id', 'nom', 'ville'] },
        { model: Projet, as: 'projet', attributes: ['id', 'nom'] },
        { model: Marque, attributes: ['id', 'nom'] },
        { model: EtatMateriel, attributes: ['id', 'libelle', 'couleur'] },
        {
          model: Affectation,
          required: false,
          include: [
            { model: Agent, attributes: ['id', 'nom', 'prenom', 'matricule'] },
            { model: Projet, as: 'projet', attributes: ['id', 'nom'] }
          ]
        }
      ],
      order: [['createdAt', 'DESC']]
    });
    
    // Convertir en JSON et garder seulement les affectations 'en_cours'
    let result = materiels.map(materiel => {
      const data = materiel.toJSON();
      if (data.Affectations) {
        data.Affectations = data.Affectations.filter(aff => aff.statut === 'en_cours');
      }
      return data;
    });

    // Filtrer par projet EN JAVASCRIPT (plus fiable que le SQL complexe)
    if (shouldFilter) {
      const pid = String(projetId);
      result = result.filter(m => {
        if (String(m.id_projet) === pid) return true;
        if (m.Affectations && m.Affectations.some(aff => String(aff.projet_id) === pid)) return true;
        return false;
      });
    }
    // Filtrer par unité
    if (shouldFilterUnite) {
      const uid = String(uniteId);
      result = result.filter(m => String(m.unite_id) === uid);
    }
    
    console.log('Materiels found:', result.length, shouldFilter ? `(filtered by projet ${projetId})` : '', shouldFilterUnite ? `(filtered by unite ${uniteId})` : '(no filter)');
    res.json(result);
  } catch (error) {
    console.error('Erreur récupération matériels:', error);
    require('fs').writeFileSync('debug_error.txt', error.stack || error.toString());
    res.status(500).json({ message: 'Erreur lors de la récupération des matériels' });
  }
};

exports.getMaterielById = async (req, res) => {
  try {
    const materiel = await Materiel.findByPk(req.params.id, {
      include: [
        { model: TypeMateriel, attributes: ['id', 'nom'] },
        { model: Localisation, attributes: ['id', 'nom', 'ville'] },
        { model: Projet, as: 'projet', attributes: ['id', 'nom'] },
        { model: Marque, attributes: ['id', 'nom'] },
        { model: EtatMateriel, attributes: ['id', 'libelle', 'couleur'] },
        {
          model: Affectation,
          required: false,
          include: [
            {
              model: Agent,
              attributes: ['id', 'nom', 'prenom', 'matricule']
            },
            {
              model: Projet,
              as: 'projet',
              attributes: ['id', 'nom']
            }
          ]
        }
      ]
    });
    
    if (!materiel) {
      return res.status(404).json({ message: 'Matériel non trouvé' });
    }
    
    // Filter affectations to keep only 'en_cours' ones
    const materielData = materiel.toJSON();
    if (materielData.Affectations) {
      materielData.Affectations = materielData.Affectations.filter(
        aff => aff.statut === 'en_cours'
      );
    }
    
    res.json(materielData);
  } catch (error) {
    console.error('Erreur récupération matériel:', error);
    res.status(500).json({ message: 'Erreur lors de la récupération du matériel' });
  }
};

exports.createMateriel = async (req, res) => {
  try {
    const { libelle, numero_serie, id_projet, date_acquisition, valeur, description, unite_id } = req.body;
    let { type_id, etat_id, marque_id, localisation_id } = req.body;

    const finalTypeId = await findOrCreateEntity(TypeMateriel, type_id);
    const finalEtatId = await findOrCreateEntity(EtatMateriel, etat_id, 'libelle');
    const finalMarqueId = await findOrCreateEntity(Marque, marque_id);
    const finalLocalisationId = await findOrCreateEntity(Localisation, localisation_id);

    const materiel = await Materiel.create({
      libelle,
      numero_serie,
      type_id: finalTypeId,
      etat_id: finalEtatId,
      date_acquisition: date_acquisition || null,
      valeur: (valeur === '' || valeur === undefined) ? null : valeur,
      localisation_id: finalLocalisationId,
      id_projet: id_projet || null,
      marque_id: finalMarqueId,
      unite_id: unite_id || null,
      description: description || null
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
      valeur: materiel.valeur
    };

    const updateData = { ...req.body };
    
    if (updateData.type_id !== undefined) updateData.type_id = await findOrCreateEntity(TypeMateriel, updateData.type_id);
    if (updateData.etat_id !== undefined) updateData.etat_id = await findOrCreateEntity(EtatMateriel, updateData.etat_id, 'libelle');
    if (updateData.marque_id !== undefined) updateData.marque_id = await findOrCreateEntity(Marque, updateData.marque_id);
    if (updateData.localisation_id !== undefined) updateData.localisation_id = await findOrCreateEntity(Localisation, updateData.localisation_id);

    ['id_projet', 'date_acquisition', 'valeur'].forEach(key => {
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

    // Nettoyage de l'historique pour ce matériel (SET NULL)
    await Historique.update({ materiel_id: null }, { where: { materiel_id: req.params.id } });

    await materiel.destroy();

    res.json({ message: 'Matériel supprimé avec succès' });
  } catch (error) {
    console.error('Erreur suppression matériel:', error);
    res.status(500).json({ message: 'Erreur lors de la suppression du matériel' });
  }
};