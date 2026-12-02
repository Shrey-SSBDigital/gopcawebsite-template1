const express = require('express');
const router = express.Router();
const downloadController = require('../controllers/downloadController');
const uploadDocument = require('../middleware/uploadDocument');
const { requireAuth } = require('../middleware/authMiddleware');

router.get('/', downloadController.getDownloads);
router.post('/', requireAuth, uploadDocument.single('file'), downloadController.createDownload);
router.put('/:id', requireAuth, uploadDocument.single('file'), downloadController.updateDownload);
router.delete('/:id', requireAuth, downloadController.deleteDownload);

module.exports = router;
