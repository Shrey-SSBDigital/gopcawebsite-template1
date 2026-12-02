const express = require('express');
const { createStatusHandlers } = require('../controllers/statusOperatorController');
const { requireAuth } = require('../middleware/authMiddleware');

module.exports = (listType) => {
  const router = express.Router();
  const handlers = createStatusHandlers(listType);

  router.get('/', handlers.getAll);
  router.post('/', requireAuth, handlers.create);
  router.post('/bulk', requireAuth, handlers.bulkImport);
  router.put('/:id', requireAuth, handlers.update);
  router.delete('/:id', requireAuth, handlers.remove);

  return router;
};
