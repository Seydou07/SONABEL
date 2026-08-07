const express = require('express');
const router = express.Router();
const materielController = require('../controllers/materielController');
const { protect, admin, authorize, filterByProject, filterByUnite } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', filterByProject, filterByUnite, materielController.getAllMateriels);
router.get('/:id', filterByProject, materielController.getMaterielById);

router.post('/', authorize('admin', 'manager', 'user'), materielController.createMateriel);
router.put('/:id', authorize('admin', 'manager'), materielController.updateMateriel);
router.delete('/:id', admin, materielController.deleteMateriel);

module.exports = router;