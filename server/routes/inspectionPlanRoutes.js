const express = require('express');
const router = express.Router();
const inspectionPlanController = require('../controllers/inspectionPlanController');
const { requireAuth } = require('../middleware/authMiddleware');

router.get('/', inspectionPlanController.getInspectionPlans);
router.post('/', requireAuth, inspectionPlanController.upsertInspectionPlan);
router.put('/:yearOrId', requireAuth, inspectionPlanController.upsertInspectionPlan);
router.delete('/:yearOrId', requireAuth, inspectionPlanController.deleteInspectionPlan);

module.exports = router;
