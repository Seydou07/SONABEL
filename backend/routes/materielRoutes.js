const express = require('express');
const router = express.Router();
const materielController = require('../controllers/materielController');
const { protect, admin, authorize, filterByService } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', filterByService, materielController.getAllMateriels);
router.get('/:id', filterByService, materielController.getMaterielById);

router.post('/', authorize('admin', 'manager', 'user'), materielController.createMateriel);
router.put('/:id', authorize('admin', 'manager'), materielController.updateMateriel);
router.delete('/:id', authorize('admin', 'manager'), materielController.deleteMateriel);

module.exports = router;