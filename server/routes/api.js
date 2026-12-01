const express = require('express');
const router = express.Router();
const { isMongoConnected, getStore, saveStore, resetStore } = require('../db');
const Operator = require('../models/Operator');
const ICS = require('../models/ICS');
const Staff = require('../models/Staff');
const Application = require('../models/Application');
const Inquiry = require('../models/Inquiry');
const Circular = require('../models/Circular');
const ApprovedInput = require('../models/ApprovedInput');

const operatorController = require('../controllers/operatorController');
const icsController = require('../controllers/icsController');
const staffController = require('../controllers/staffController');
const governingBoardController = require('../controllers/governingBoardController');
const approvedInputController = require('../controllers/approvedInputController');
const bannerController = require('../controllers/bannerController');
const albumController = require('../controllers/albumController');
const inspectionPlanController = require('../controllers/inspectionPlanController');
const faqController = require('../controllers/faqController');

// Helper to get collection either from DB or Store
const getCollection = (name) => {
  const store = getStore();
  if (!store[name]) {
    store[name] = [];
  }
  return store[name];
};

// ================= HEALTH & STATS =================
router.get('/health', (req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    database: isMongoConnected() ? 'MongoDB' : 'Resilient JSON Store',
    version: '1.0.0'
  });
});

router.get('/stats', async (req, res) => {
  try {
    const store = getStore();
    let individualCount = 0;
    let icsCount = 0;
    let staffCount = 0;
    let totalLand = 0;

    if (isMongoConnected()) {
      const [ops, icsDocs, sCount] = await Promise.all([
        Operator.find({}, 'totalAreaHectares').lean(),
        ICS.find({}, 'totalAreaHectares').lean(),
        Staff.countDocuments()
      ]);
      individualCount = ops.length;
      icsCount = icsDocs.length;
      staffCount = sCount;
      totalLand = [...ops, ...icsDocs].reduce((acc, curr) => acc + (Number(curr.totalAreaHectares) || 0), 0);
    } else {
      const operators = getCollection('operators');
      const icsDocs = store.ics && store.ics.length > 0
        ? store.ics
        : operators.filter(o => o.operatorType === 'Grower Group (ICS)');
      const farmers = operators.filter(o => o.operatorType !== 'Grower Group (ICS)');
      individualCount = farmers.length;
      icsCount = icsDocs.length;
      staffCount = getCollection('staff').length;
      totalLand = [...farmers, ...icsDocs].reduce((acc, curr) => acc + (Number(curr.totalAreaHectares) || 0), 0);
    }

    const applications = getCollection('applications');
    const inputs = getCollection('approvedInputs');

    res.json({
      success: true,
      stats: store.stats || [],
      counts: {
        totalOperators: individualCount + icsCount,
        individualFarmers: individualCount,
        growerGroups: icsCount,
        staffCount,
        totalLandHectares: Math.round(totalLand),
        approvedInputs: inputs.length,
        pendingApplications: applications.filter(a => a.status === 'Submitted' || a.status === 'Under Review').length,
        totalApplications: applications.length
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ================= AUTH & OFFICERS =================
router.get('/auth/officers', (req, res) => {
  const officers = getCollection('officers');
  // Return officer info without sensitive PINs
  const safeOfficers = officers.map(o => ({
    id: o.id,
    username: o.username,
    name: o.name,
    role: o.role,
    email: o.email,
    badge: o.badge,
    division: o.division
  }));
  res.json({ success: true, officers: safeOfficers });
});

router.post('/auth/login', (req, res) => {
  const { officerId, pin } = req.body;
  const officers = getCollection('officers');
  
  const officer = officers.find(o => o.id === officerId || o.username === officerId);
  if (!officer) {
    return res.status(404).json({ success: false, message: 'Officer record not found in GOPCA roster.' });
  }

  // Official PIN is 1860 (from Societies Registration Act 1860) or custom per officer
  const validPin = officer.pin || '1860';
  if (String(pin).trim() !== String(validPin).trim()) {
    return res.status(401).json({ success: false, message: 'Invalid 4-digit Officer PIN.' });
  }

  res.json({
    success: true,
    message: 'Authentication successful. Officer session initiated.',
    officer: {
      id: officer.id,
      username: officer.username,
      name: officer.name,
      role: officer.role,
      email: officer.email,
      badge: officer.badge,
      division: officer.division
    },
    token: `gopca-jwt-${Date.now()}`
  });
});

// ================= OPERATORS (INDIVIDUAL FARMERS) =================
router.get('/operators', operatorController.getOperators);
router.post('/operators', operatorController.createOperator);
router.post('/operators/bulk', operatorController.bulkImportOperators);
router.put('/operators/:id', operatorController.updateOperator);
router.delete('/operators/:id', operatorController.deleteOperator);

// ================= ICS (GROWER GROUPS) =================
router.get('/ics', icsController.getICSList);
router.post('/ics', icsController.createICS);
router.post('/ics/bulk', icsController.bulkImportICS);
router.put('/ics/:id', icsController.updateICS);
router.delete('/ics/:id', icsController.deleteICS);

// ================= APPROVED INPUTS =================
router.get('/inputs', approvedInputController.getInputs);
router.post('/inputs', approvedInputController.createInput);
router.put('/inputs/:id', approvedInputController.updateInput);
router.delete('/inputs/:id', approvedInputController.deleteInput);

// ================= CIRCULARS =================
router.get('/circulars', (req, res) => {
  const circulars = getCollection('circulars');
  res.json({ success: true, count: circulars.length, circulars });
});

router.post('/circulars', (req, res) => {
  const circulars = getCollection('circulars');
  const newCirc = {
    id: `circ-${Date.now()}`,
    referenceNo: req.body.referenceNo || `GOPCA/CIR/${new Date().getFullYear()}/${Math.floor(10 + Math.random() * 90)}`,
    title: req.body.title,
    category: req.body.category || 'General Notice',
    summary: req.body.summary || '',
    date: req.body.date || new Date().toISOString().slice(0, 10),
    isImportant: Boolean(req.body.isImportant)
  };

  circulars.unshift(newCirc);
  saveStore();
  res.status(201).json({ success: true, circular: newCirc });
});

router.delete('/circulars/:id', (req, res) => {
  const store = getStore();
  store.circulars = getCollection('circulars').filter(c => c.id !== req.params.id);
  saveStore();
  res.json({ success: true, message: 'Circular deleted' });
});

// ================= DOWNLOADS =================
router.get('/downloads', (req, res) => {
  const downloads = getCollection('downloads');
  res.json({ success: true, count: downloads.length, downloads });
});

router.post('/downloads', (req, res) => {
  const downloads = getCollection('downloads');
  const newDl = {
    id: `dl-${Date.now()}`,
    formNumber: req.body.formNumber || `Form GOPCA/GEN-${Math.floor(10 + Math.random() * 90)}`,
    title: req.body.title,
    category: req.body.category || 'Application Forms',
    fileFormat: 'PDF',
    fileSize: req.body.fileSize || '520 KB',
    description: req.body.description || ''
  };

  downloads.unshift(newDl);
  saveStore();
  res.status(201).json({ success: true, download: newDl });
});

router.delete('/downloads/:id', (req, res) => {
  const store = getStore();
  store.downloads = getCollection('downloads').filter(d => d.id !== req.params.id);
  saveStore();
  res.json({ success: true, message: 'Download form removed' });
});

// ================= APPLICATIONS =================
router.get('/applications', (req, res) => {
  const applications = getCollection('applications');
  res.json({ success: true, count: applications.length, applications });
});

router.post('/applications', (req, res) => {
  const applications = getCollection('applications');
  const year = new Date().getFullYear();
  const serial = Math.floor(100 + Math.random() * 900);
  const applicationNo = `GOPCA/APP/${year}/0${serial}`;

  const newApp = {
    id: `app-${Date.now()}`,
    applicationNo,
    status: 'Submitted',
    createdAt: new Date().toISOString(),
    formData: req.body.formData || req.body,
    feeSummary: req.body.feeSummary || {},
    totalFeeCalculated: req.body.totalFeeCalculated || 0,
    officerRemarks: 'Application received online. Scheduled for document scrutiny.'
  };

  applications.unshift(newApp);
  saveStore();
  res.status(201).json({
    success: true,
    message: 'Application submitted successfully. Keep your Application Number for tracking.',
    application: newApp
  });
});

router.put('/applications/:id', (req, res) => {
  const applications = getCollection('applications');
  const idx = applications.findIndex(a => a.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Application not found' });

  applications[idx] = { ...applications[idx], ...req.body };
  saveStore();
  res.json({ success: true, application: applications[idx] });
});

router.delete('/applications/:id', (req, res) => {
  const store = getStore();
  store.applications = getCollection('applications').filter(a => a.id !== req.params.id);
  saveStore();
  res.json({ success: true, message: 'Application archived' });
});

// ================= INQUIRIES =================
router.get('/inquiries', (req, res) => {
  const inquiries = getCollection('inquiries');
  res.json({ success: true, count: inquiries.length, inquiries });
});

router.post('/inquiries', (req, res) => {
  const inquiries = getCollection('inquiries');
  const newInq = {
    id: `inq-${Date.now()}`,
    name: req.body.name,
    email: req.body.email || '',
    contact: req.body.contact,
    address: req.body.address || '',
    message: req.body.message,
    status: 'Pending',
    createdAt: new Date().toISOString()
  };

  inquiries.unshift(newInq);
  saveStore();
  res.status(201).json({ success: true, message: 'Inquiry registered with GOPCA citizen cell.', inquiry: newInq });
});

router.put('/inquiries/:id', (req, res) => {
  const inquiries = getCollection('inquiries');
  const idx = inquiries.findIndex(i => i.id === req.params.id);
  if (idx === -1) return res.status(404).json({ success: false, message: 'Inquiry not found' });

  inquiries[idx] = { ...inquiries[idx], ...req.body };
  saveStore();
  res.json({ success: true, inquiry: inquiries[idx] });
});

router.delete('/inquiries/:id', (req, res) => {
  const store = getStore();
  store.inquiries = getCollection('inquiries').filter(i => i.id !== req.params.id);
  saveStore();
  res.json({ success: true, message: 'Inquiry deleted' });
});

// ================= STAFF & GOVERNING BOARD =================
router.get('/staff', staffController.getStaff);
router.post('/staff', staffController.createStaff);
router.put('/staff/:id', staffController.updateStaff);
router.delete('/staff/:id', staffController.deleteStaff);

router.get('/governing-board', governingBoardController.getGoverningBoard);
router.post('/governing-board', governingBoardController.createGoverningBoardMember);
router.put('/governing-board/:id', governingBoardController.updateGoverningBoardMember);
router.delete('/governing-board/:id', governingBoardController.deleteGoverningBoardMember);

// ================= HOME BANNERS =================
router.get('/banners', bannerController.getBanners);
router.post('/banners', bannerController.createBanner);
router.put('/banners/:id', bannerController.updateBanner);
router.delete('/banners/:id', bannerController.deleteBanner);

// ================= PHOTO ALBUMS =================
router.get('/albums', albumController.getAlbums);
router.post('/albums', albumController.createAlbum);
router.put('/albums/:id', albumController.updateAlbum);
router.delete('/albums/:id', albumController.deleteAlbum);

// ================= ANNUAL INSPECTION PLANS =================
router.get('/inspection-plans', inspectionPlanController.getInspectionPlans);
router.post('/inspection-plans', inspectionPlanController.upsertInspectionPlan);
router.put('/inspection-plans/:yearOrId', inspectionPlanController.upsertInspectionPlan);
router.delete('/inspection-plans/:yearOrId', inspectionPlanController.deleteInspectionPlan);

// ================= FAQS =================
router.get('/faqs', faqController.getFAQs);
router.post('/faqs', faqController.createFAQ);
router.put('/faqs/:id', faqController.updateFAQ);
router.delete('/faqs/:id', faqController.deleteFAQ);

// ================= BACKUP & RESET =================
router.get('/backup', (req, res) => {
  res.json({ success: true, data: getStore() });
});

router.post('/backup', (req, res) => {
  if (req.body.data && typeof req.body.data === 'object') {
    const store = getStore();
    Object.assign(store, req.body.data);
    saveStore();
    return res.json({ success: true, message: 'Database state imported successfully.' });
  }
  res.status(400).json({ success: false, message: 'Invalid backup structure' });
});

router.post('/reset', (req, res) => {
  const fresh = resetStore();
  res.json({ success: true, message: 'Reset to statutory GOPCA baseline records.', data: fresh });
});

module.exports = router;
