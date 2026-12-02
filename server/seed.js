const dotenv = require('dotenv');
const dns = require('dns');
const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const Operator = require('./models/Operator');
const ICS = require('./models/ICS');
const Staff = require('./models/Staff');
const GoverningBoard = require('./models/GoverningBoard');
const ApprovedInput = require('./models/ApprovedInput');
const Banner = require('./models/Banner');
const Album = require('./models/Album');
const InspectionPlan = require('./models/InspectionPlan');
const FAQ = require('./models/FAQ');
const OperatorStatusRecord = require('./models/OperatorStatusRecord');
const User = require('./models/User');

dotenv.config({ path: path.join(__dirname, '.env') });

async function seedDatabase() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    console.error('ERROR: MONGO_URI environment variable is not set.');
    process.exit(1);
  }

  if (mongoUri.startsWith('mongodb+srv://') && !process.env.VERCEL) {
    try { dns.setServers(['8.8.8.8', '1.1.1.1']); } catch (e) {}
  }

  await mongoose.connect(mongoUri);
  console.log('Connected to MongoDB.');

  const initialPath = path.join(__dirname, 'data', 'initialData.json');
  const data = JSON.parse(fs.readFileSync(initialPath, 'utf8'));

  const allOps = data.operators || [];
  const farmers = allOps.filter((o) => o.operatorType !== 'Grower Group (ICS)');
  const icsList = Array.isArray(data.ics) && data.ics.length > 0
    ? data.ics
    : allOps.filter((o) => o.operatorType === 'Grower Group (ICS)');
  const staffList = data.staff || [];
  const boardList = data.governingBoard || [];
  const inputsList = data.approvedInputs || [];
  const bannersList = (data.banners || []).map((b, idx) => ({
    ...b,
    id: String(b.id || `ban-${idx + 1}`),
    order: b.order !== undefined ? Number(b.order) : idx + 1
  }));
  const albumsList = data.albums || [];
  const inspectionPlansList = Array.isArray(data.inspectionPlans) && data.inspectionPlans.length > 0
    ? data.inspectionPlans
    : (Array.isArray(data.inspectionPlan) && data.inspectionPlan.length > 0
        ? [{ id: 'plan-2026', year: '2026', title: 'Annual Inspection Plan 2026', rows: data.inspectionPlan }]
        : []);
  const faqsList = data.faqs || [];

  const mapStatusRecords = (list, listType) =>
    (list || []).map((r, idx) => ({
      listType,
      srNo: Number(r.srNo) || idx + 1,
      operatorName: String(r.operatorName || r.name || 'Unnamed Operator').trim(),
      registrationNo: String(r.registrationNo || r.regNo || '').trim(),
      district: String(r.district || '').trim(),
      operatorType: String(r.operatorType || r.type || '').trim(),
      scopeCertificateNo: String(r.scopeCertificateNo || r.scopeCertNo || '').trim(),
      action: String(r.action || '').trim(),
      actionFromDate: String(r.actionFromDate || r.actionDate || '').trim(),
      actionToDate: String(r.actionToDate || r.validityEnd || '').trim(),
      dateOfRegistration: String(
        r.dateOfRegistration || (listType === 'discontinued' ? (r.scopeCertNo || r.date) : r.date) || ''
      ).trim(),
      address: String(r.address || (listType === 'discontinued' ? (r.date || r.reason) : '') || '').trim(),
      cbRemarks: String(r.cbRemarks || r.remarks || r.reason || '').trim()
    }));

  const suspendedList = mapStatusRecords(data.suspendedOps, 'suspended');
  const terminatedList = mapStatusRecords(data.terminatedOps, 'terminated');
  const discontinuedList = mapStatusRecords(data.discontinuedOps, 'discontinued');
  const allStatusRecords = [...suspendedList, ...terminatedList, ...discontinuedList];

  await Operator.deleteMany({});
  if (farmers.length > 0) await Operator.insertMany(farmers, { ordered: false });

  await ICS.deleteMany({});
  if (icsList.length > 0) await ICS.insertMany(icsList, { ordered: false });

  await Staff.deleteMany({});
  if (staffList.length > 0) await Staff.insertMany(staffList, { ordered: false });

  await GoverningBoard.deleteMany({});
  if (boardList.length > 0) await GoverningBoard.insertMany(boardList, { ordered: false });

  await ApprovedInput.deleteMany({});
  if (inputsList.length > 0) await ApprovedInput.insertMany(inputsList, { ordered: false });

  await Banner.deleteMany({});
  if (bannersList.length > 0) await Banner.insertMany(bannersList, { ordered: false });

  await Album.deleteMany({});
  if (albumsList.length > 0) await Album.insertMany(albumsList, { ordered: false });

  await InspectionPlan.deleteMany({});
  if (inspectionPlansList.length > 0) await InspectionPlan.insertMany(inspectionPlansList, { ordered: false });

  await FAQ.deleteMany({});
  if (faqsList.length > 0) await FAQ.insertMany(faqsList, { ordered: false });

  await OperatorStatusRecord.deleteMany({});
  if (allStatusRecords.length > 0) await OperatorStatusRecord.insertMany(allStatusRecords, { ordered: false });

  const existingAdmin = await User.findOne({ userId: 'admin' });
  if (!existingAdmin) {
    await User.create({
      userId: 'admin',
      email: 'dirgopca@gmail.com',
      password: process.env.ADMIN_PASSWORD || 'Gopca@Admin1860',
      name: 'Shri Anil Patel',
      role: 'admin',
      status: 'active'
    });
  }

  console.log(`Seeded MongoDB: ${farmers.length} Farmer Operators, ${icsList.length} ICS Grower Groups, ${staffList.length} Staff, ${boardList.length} Governing Board, ${inputsList.length} Approved Inputs, ${bannersList.length} Banners, ${albumsList.length} Albums, ${inspectionPlansList.length} Inspection Plans, ${faqsList.length} FAQs, ${suspendedList.length} Suspended, ${terminatedList.length} Terminated, ${discontinuedList.length} Discontinued.`);

  await mongoose.disconnect();
  process.exit(0);
}

seedDatabase().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
