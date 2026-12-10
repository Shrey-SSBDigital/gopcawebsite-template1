const express = require('express');
const router = express.Router();
const trainingController = require('../controllers/trainingController');
const { requireAuth } = require('../middleware/authMiddleware');

router.get('/', requireAuth, trainingController.getTrainings);
router.post('/', requireAuth, trainingController.createTraining);
router.put('/:id', requireAuth, trainingController.updateTraining);
router.delete('/:id', requireAuth, trainingController.deleteTraining);

module.exports = router;
