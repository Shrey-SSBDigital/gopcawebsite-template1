const express = require('express');
const router = express.Router();
const inspectionPlanController = require('../controllers/inspectionPlanController');

router.get('/', inspectionPlanController.getInspectionPlans);
router.post('/', inspectionPlanController.upsertInspectionPlan);
router.put('/:yearOrId', inspectionPlanController.upsertInspectionPlan);
router.delete('/:yearOrId', inspectionPlanController.deleteInspectionPlan);

module.exports = router;
