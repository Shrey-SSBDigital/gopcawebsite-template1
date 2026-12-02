const express = require('express');
const router = express.Router();
const albumController = require('../controllers/albumController');
const { requireAuth } = require('../middleware/authMiddleware');

router.get('/', albumController.getAlbums);
router.post('/', requireAuth, albumController.createAlbum);
router.put('/:id', requireAuth, albumController.updateAlbum);
router.delete('/:id', requireAuth, albumController.deleteAlbum);

module.exports = router;
