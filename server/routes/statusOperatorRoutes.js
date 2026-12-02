const express = require('express');
const { createStatusHandlers } = require('../controllers/statusOperatorController');

module.exports = (listType) => {
  const router = express.Router();
  const handlers = createStatusHandlers(listType);

  router.get('/', handlers.getAll);
  router.post('/', handlers.create);
  router.post('/bulk', handlers.bulkImport);
  router.put('/:id', handlers.update);
  router.delete('/:id', handlers.remove);

  return router;
};
