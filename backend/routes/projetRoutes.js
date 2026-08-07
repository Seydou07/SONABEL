// routes/projetRoutes.js
const express = require('express');
const router = express.Router();
const projetController = require('../controllers/projetController');
const { protect, admin, authorize, filterByProject, filterByUnite } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', filterByProject, filterByUnite, projetController.getAllProjets);
router.get('/:id', filterByProject, projetController.getProjetById);

router.post('/', authorize('admin', 'manager', 'user'), projetController.createProjet);
router.put('/:id', authorize('admin', 'manager'), projetController.updateProjet);
router.delete('/:id', admin, projetController.deleteProjet);

module.exports = router;