const express = require('express');
const router = express.Router();
const videoController = require('../controllers/videoController');
const uploadVideo = require('../middleware/uploadVideo');
const { requireAuth } = require('../middleware/authMiddleware');

const uploadFields = uploadVideo.fields([
  { name: 'video', maxCount: 1 },
  { name: 'thumbnail', maxCount: 1 }
]);

router.get('/', videoController.getVideos);
router.post('/', requireAuth, uploadFields, videoController.createVideo);
router.put('/:id', requireAuth, uploadFields, videoController.updateVideo);
router.delete('/:id', requireAuth, videoController.deleteVideo);

module.exports = router;
