// routes/statsRoutes.js
const express = require('express');
const router = express.Router();
const statsController = require('../controllers/statsController');

const { protect, filterByProject } = require('../middleware/authMiddleware');

router.get('/', protect, filterByProject, statsController.getStats);

module.exports = router;
