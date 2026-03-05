const express = require('express');
const router = express.Router();
const agentController = require('../controllers/agentController');
const { protect, admin, authorize, filterByService } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', filterByService, agentController.getAllAgents);
router.get('/:id', filterByService, agentController.getAgentById);

router.post('/', protect, authorize('admin', 'manager', 'user'), agentController.createAgent);
router.put('/:id', authorize('admin', 'manager'), agentController.updateAgent);
router.delete('/:id', authorize('admin', 'manager'), agentController.deleteAgent);

module.exports = router;