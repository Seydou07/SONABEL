// routes/pvRoutes.js
const express = require('express');
const router = express.Router();
const pvController = require('../controllers/pvController');
const { protect, admin, filterByProject, filterByUnite, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.use(protect);

router.get('/', filterByProject, filterByUnite, pvController.getAll);
router.get('/:id', pvController.getById);
router.get('/:id/download', pvController.downloadFile);
router.get('/:id/view', pvController.viewFile);

router.post('/', authorize('admin', 'manager', 'user'), upload.single('fichier'), pvController.create);
router.put('/:id', authorize('admin', 'manager', 'user'), upload.single('fichier'), pvController.update);
router.delete('/:id', admin, pvController.delete);

module.exports = router;