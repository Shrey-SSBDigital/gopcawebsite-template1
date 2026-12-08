const mongoose = require('mongoose');
const dns = require('dns');
const fs = require('fs');
const path = require('path');

const INITIAL_DATA_PATH = path.join(__dirname, 'data', 'initialData.json');
const STORE_DATA_PATH = path.join(__dirname, 'data', 'store.json');

// In-memory / JSON store fallback state
let isMongoConnected = false;
let store = null;

function loadStore() {
  if (fs.existsSync(STORE_DATA_PATH)) {
    try {
      return JSON.parse(fs.readFileSync(STORE_DATA_PATH, 'utf8'));
    } catch (e) {
      console.warn('Error reading store.json, falling back to initialData.json', e.message);
    }
  }
  if (fs.existsSync(INITIAL_DATA_PATH)) {
    try {
      const data = JSON.parse(fs.readFileSync(INITIAL_DATA_PATH, 'utf8'));
      try {
        fs.writeFileSync(STORE_DATA_PATH, JSON.stringify(data, null, 2));
      } catch (writeErr) {
        // Safe in read-only environment like Vercel Lambda
      }
      return data;
    } catch (e) {
      console.error('Error reading initialData.json', e);
    }
  }
  return {};
}

function saveStore() {
  if (store) {
    try {
      fs.writeFileSync(STORE_DATA_PATH, JSON.stringify(store, null, 2));
    } catch (e) {
      // Safe fallback on read-only serverless filesystems
      console.warn('Notice: Disk write skipped in serverless environment:', e.message);
    }
  }
}

async function connectDB() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    isMongoConnected = false;
    store = loadStore();
    return;
  }

  try {
    if (mongoUri.startsWith('mongodb+srv://') && !process.env.VERCEL) {
      try { dns.setServers(['8.8.8.8', '1.1.1.1']); } catch (e) {}
    }
    // Attempt Mongoose connection with 2.5s server selection timeout
    await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000
    });
    isMongoConnected = true;
    console.log(`✓ Connected to MongoDB at ${mongoUri}`);

    // Auto-seed Operators, ICS, Staff, Governing Board, and Approved Inputs into MongoDB if empty
    const Operator = require('./models/Operator');
    const ICS = require('./models/ICS');
    const Staff = require('./models/Staff');
    const GoverningBoard = require('./models/GoverningBoard');
    const ApprovedInput = require('./models/ApprovedInput');
    const Banner = require('./models/Banner');
    const Album = require('./models/Album');
    const InspectionPlan = require('./models/InspectionPlan');
    const FAQ = require('./models/FAQ');
    const PageContent = require('./models/PageContent');
    const { DEFAULT_PAGES } = require('./data/defaultPageContents');
    const seedData = loadStore();

    if ((await Operator.countDocuments()) === 0 && Array.isArray(seedData.operators)) {
      const farmers = seedData.operators.filter((o) => o.operatorType !== 'Grower Group (ICS)');
      if (farmers.length > 0) {
        await Operator.insertMany(farmers, { ordered: false }).catch(() => {});
        console.log(`✓ Seeded ${farmers.length} Farmer Operators into MongoDB.`);
      }
    }

    if ((await ICS.countDocuments()) === 0) {
      const icsList = Array.isArray(seedData.ics) && seedData.ics.length > 0
        ? seedData.ics
        : (seedData.operators || []).filter((o) => o.operatorType === 'Grower Group (ICS)');
      if (icsList.length > 0) {
        await ICS.insertMany(icsList, { ordered: false }).catch(() => {});
        console.log(`✓ Seeded ${icsList.length} ICS Grower Groups into MongoDB.`);
      }
    }

    if ((await Staff.countDocuments()) === 0 && Array.isArray(seedData.staff) && seedData.staff.length > 0) {
      await Staff.insertMany(seedData.staff, { ordered: false }).catch(() => {});
      console.log(`✓ Seeded ${seedData.staff.length} Personnel & Staff into MongoDB.`);
    }

    if ((await GoverningBoard.countDocuments()) === 0 && Array.isArray(seedData.governingBoard) && seedData.governingBoard.length > 0) {
      await GoverningBoard.insertMany(seedData.governingBoard, { ordered: false }).catch(() => {});
      console.log(`✓ Seeded ${seedData.governingBoard.length} Governing Board members into MongoDB.`);
    }

    if ((await ApprovedInput.countDocuments()) === 0 && Array.isArray(seedData.approvedInputs) && seedData.approvedInputs.length > 0) {
      await ApprovedInput.insertMany(seedData.approvedInputs, { ordered: false }).catch(() => {});
      console.log(`✓ Seeded ${seedData.approvedInputs.length} Approved Inputs into MongoDB.`);
    }

    if ((await Banner.countDocuments()) === 0 && Array.isArray(seedData.banners) && seedData.banners.length > 0) {
      const normalizedBanners = seedData.banners.map((b, idx) => ({
        ...b,
        id: String(b.id || `ban-${idx + 1}`),
        order: b.order !== undefined ? Number(b.order) : idx + 1
      }));
      await Banner.insertMany(normalizedBanners, { ordered: false }).catch(() => {});
      console.log(`✓ Seeded ${normalizedBanners.length} Home Banners into MongoDB.`);
    }

    if ((await Album.countDocuments()) === 0 && Array.isArray(seedData.albums) && seedData.albums.length > 0) {
      await Album.insertMany(seedData.albums, { ordered: false }).catch(() => {});
      console.log(`✓ Seeded ${seedData.albums.length} Photo Albums into MongoDB.`);
    }

    if ((await InspectionPlan.countDocuments()) === 0) {
      const plansToSeed = Array.isArray(seedData.inspectionPlans) && seedData.inspectionPlans.length > 0
        ? seedData.inspectionPlans
        : (Array.isArray(seedData.inspectionPlan) && seedData.inspectionPlan.length > 0
            ? [{ id: 'plan-2026', year: '2026', title: 'Annual Inspection Plan 2026', rows: seedData.inspectionPlan }]
            : []);
      if (plansToSeed.length > 0) {
        await InspectionPlan.insertMany(plansToSeed, { ordered: false }).catch(() => {});
        console.log(`✓ Seeded ${plansToSeed.length} Annual Inspection Plan(s) into MongoDB.`);
      }
    }

    if ((await FAQ.countDocuments()) === 0 && Array.isArray(seedData.faqs) && seedData.faqs.length > 0) {
      await FAQ.insertMany(seedData.faqs, { ordered: false }).catch(() => {});
      console.log(`✓ Seeded ${seedData.faqs.length} FAQs into MongoDB.`);
    }

    if ((await PageContent.countDocuments()) === 0) {
      const pageDocs = Object.entries(DEFAULT_PAGES).map(([key, val]) => ({
        key,
        eyebrow: val.eyebrow || '',
        title: val.title || '',
        subtitle: val.subtitle || '',
        data: val.data || {}
      }));
      if (pageDocs.length > 0) {
        await PageContent.insertMany(pageDocs, { ordered: false }).catch(() => {});
        console.log(`✓ Seeded ${pageDocs.length} PageContent documents into MongoDB.`);
      }
    }
  } catch (err) {
    isMongoConnected = false;
    console.log(`ℹ MongoDB not reachable (${err.message}). Using resilient local JSON store.`);
    store = loadStore();
  }
}

function getStore() {
  if (!store) {
    store = loadStore();
  }
  return store;
}

function resetStore() {
  if (fs.existsSync(INITIAL_DATA_PATH)) {
    store = JSON.parse(fs.readFileSync(INITIAL_DATA_PATH, 'utf8'));
    saveStore();
  }
  return store;
}

module.exports = {
  connectDB,
  isMongoConnected: () => isMongoConnected,
  getStore,
  saveStore,
  resetStore
};
