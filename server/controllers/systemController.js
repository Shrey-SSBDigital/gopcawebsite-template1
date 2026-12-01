const { isMongoConnected, getStore, saveStore, resetStore } = require('../db');
const Operator = require('../models/Operator');
const ICS = require('../models/ICS');
const Staff = require('../models/Staff');

exports.getHealth = (req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    database: isMongoConnected() ? 'MongoDB' : 'Resilient JSON Store',
    version: '1.0.0'
  });
};

exports.getStats = async (req, res) => {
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
      const operators = store.operators || [];
      const icsDocs = store.ics && store.ics.length > 0
        ? store.ics
        : operators.filter((o) => o.operatorType === 'Grower Group (ICS)');
      const farmers = operators.filter((o) => o.operatorType !== 'Grower Group (ICS)');
      individualCount = farmers.length;
      icsCount = icsDocs.length;
      staffCount = (store.staff || []).length;
      totalLand = [...farmers, ...icsDocs].reduce((acc, curr) => acc + (Number(curr.totalAreaHectares) || 0), 0);
    }

    const applications = store.applications || [];
    const inputs = store.approvedInputs || [];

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
        pendingApplications: applications.filter((a) => a.status === 'Submitted' || a.status === 'Under Review').length,
        totalApplications: applications.length
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getBackup = (req, res) => {
  res.json({ success: true, data: getStore() });
};

exports.importBackup = (req, res) => {
  if (req.body.data && typeof req.body.data === 'object') {
    const store = getStore();
    Object.assign(store, req.body.data);
    saveStore();
    return res.json({ success: true, message: 'Database state imported successfully.' });
  }
  res.status(400).json({ success: false, message: 'Invalid backup structure' });
};

exports.resetDatabase = (req, res) => {
  const fresh = resetStore();
  res.json({ success: true, message: 'Reset to statutory GOPCA baseline records.', data: fresh });
};
