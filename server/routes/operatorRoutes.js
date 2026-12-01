const express = require('express');
const router = express.Router();
const operatorController = require('../controllers/operatorController');

router.get('/', operatorController.getOperators);
router.post('/', operatorController.createOperator);
router.post('/bulk', operatorController.bulkImportOperators);
router.put('/:id', operatorController.updateOperator);
router.delete('/:id', operatorController.deleteOperator);

module.exports = router;
