const express = require('express');
const router = express.Router();
const agentController = require('../controllers/agentController');
const { protect, admin, authorize, filterByProject, filterByUnite } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', filterByProject, filterByUnite, agentController.getAllAgents);
router.get('/:id', filterByProject, filterByUnite, agentController.getAgentById);

router.post('/', protect, authorize('admin', 'manager', 'user'), agentController.createAgent);
router.put('/:id', authorize('admin', 'manager'), agentController.updateAgent);
router.delete('/:id', admin, agentController.deleteAgent);

module.exports = router;