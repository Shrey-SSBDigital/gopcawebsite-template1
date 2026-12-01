const express = require('express');
const router = express.Router();

const systemRoutes = require('./systemRoutes');
const authRoutes = require('./authRoutes');
const operatorRoutes = require('./operatorRoutes');
const icsRoutes = require('./icsRoutes');
const approvedInputRoutes = require('./approvedInputRoutes');
const circularRoutes = require('./circularRoutes');
const downloadRoutes = require('./downloadRoutes');
const applicationRoutes = require('./applicationRoutes');
const inquiryRoutes = require('./inquiryRoutes');
const staffRoutes = require('./staffRoutes');
const governingBoardRoutes = require('./governingBoardRoutes');
const bannerRoutes = require('./bannerRoutes');
const albumRoutes = require('./albumRoutes');
const inspectionPlanRoutes = require('./inspectionPlanRoutes');
const faqRoutes = require('./faqRoutes');

router.use('/', systemRoutes);
router.use('/auth', authRoutes);
router.use('/operators', operatorRoutes);
router.use('/ics', icsRoutes);
router.use('/inputs', approvedInputRoutes);
router.use('/circulars', circularRoutes);
router.use('/downloads', downloadRoutes);
router.use('/applications', applicationRoutes);
router.use('/inquiries', inquiryRoutes);
router.use('/staff', staffRoutes);
router.use('/governing-board', governingBoardRoutes);
router.use('/banners', bannerRoutes);
router.use('/albums', albumRoutes);
router.use('/inspection-plans', inspectionPlanRoutes);
router.use('/faqs', faqRoutes);

module.exports = router;
