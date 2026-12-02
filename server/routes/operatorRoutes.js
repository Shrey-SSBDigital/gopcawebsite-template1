const express = require('express');
const router = express.Router();
const operatorController = require('../controllers/operatorController');
const { requireAuth } = require('../middleware/authMiddleware');

router.get('/', operatorController.getOperators);
router.post('/', requireAuth, operatorController.createOperator);
router.post('/bulk', requireAuth, operatorController.bulkImportOperators);
router.put('/:id', requireAuth, operatorController.updateOperator);
router.delete('/:id', requireAuth, operatorController.deleteOperator);

module.exports = router;
