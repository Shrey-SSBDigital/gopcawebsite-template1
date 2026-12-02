const express = require('express');
const router = express.Router();
const icsController = require('../controllers/icsController');
const { requireAuth } = require('../middleware/authMiddleware');

router.get('/', icsController.getICSList);
router.post('/', requireAuth, icsController.createICS);
router.post('/bulk', requireAuth, icsController.bulkImportICS);
router.put('/:id', requireAuth, icsController.updateICS);
router.delete('/:id', requireAuth, icsController.deleteICS);

module.exports = router;
