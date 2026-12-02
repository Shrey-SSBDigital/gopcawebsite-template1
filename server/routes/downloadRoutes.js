const express = require('express');
const router = express.Router();
const downloadController = require('../controllers/downloadController');
const uploadDocument = require('../middleware/uploadDocument');

router.get('/', downloadController.getDownloads);
router.post('/', uploadDocument.single('file'), downloadController.createDownload);
router.put('/:id', uploadDocument.single('file'), downloadController.updateDownload);
router.delete('/:id', downloadController.deleteDownload);

module.exports = router;
