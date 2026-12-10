const { isMongoConnected } = require('../db');
const Operator = require('../models/Operator');
const ICS = require('../models/ICS');
const Staff = require('../models/Staff');
const GoverningBoard = require('../models/GoverningBoard');
const Banner = require('../models/Banner');
const Album = require('../models/Album');
const Download = require('../models/Download');
const ApprovedInput = require('../models/ApprovedInput');
const InspectionPlan = require('../models/InspectionPlan');
const FAQ = require('../models/FAQ');
const Inquiry = require('../models/Inquiry');
const PageContent = require('../models/PageContent');
const SiteConfig = require('../models/SiteConfig');
const OperatorStatusRecord = require('../models/OperatorStatusRecord');
const Video = require('../models/Video');
const Training = require('../models/Training');
const ManagementReview = require('../models/ManagementReview');

const countApprovedInputProducts = (inputDocs = []) =>
  inputDocs.reduce(
    (sum, group) =>
      sum + (Array.isArray(group.products) && group.products.length > 0 ? group.products.length : 1),
    0
  );

const buildStatsFromCounts = ({
  opLand,
  icsLand,
  individualFarmers,
  growerGroups,
  approvedInputsCount,
  inputProducersCount
}) => {
  const totalLand = Math.round(opLand + icsLand);
  const totalOperators = individualFarmers + growerGroups;
  return [
    {
      label: 'Certified Organic Land',
      value: totalLand.toLocaleString('en-IN'),
      unit: 'Hectares',
      context: `${Math.round(opLand).toLocaleString('en-IN')} Ha Individual + ${Math.round(icsLand).toLocaleString('en-IN')} Ha ICS`
    },
    {
      label: 'Active Certified Operators',
      value: totalOperators.toLocaleString('en-IN'),
      unit: 'Operators',
      context: `${individualFarmers} Individual Farmers & ${growerGroups} ICS Grower Groups`
    },
    {
      label: 'Approved Bio-Inputs',
      value: String(approvedInputsCount),
      unit: 'Commercial Products',
      context: `Across ${inputProducersCount} Approved Producers`
    },
    {
      label: 'APEDA Accreditation',
      value: 'NPOP/NAB/0028',
      unit: 'Valid to 2026',
      context: 'Impartial Government Certification Body'
    }
  ];
};

exports.getHealth = (req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    database: isMongoConnected() ? 'MongoDB' : 'Disconnected',
    version: '1.0.0'
  });
};

exports.getStats = async (req, res) => {
  try {
    const [
      ops,
      icsDocs,
      staffCount,
      inputDocs,
      suspendedCount,
      terminatedCount,
      discontinuedCount,
      inspectionPlansCount,
      governingBoardCount,
      bannersCount,
      albumsCount,
      videosCount,
      downloadsCount,
      faqsCount,
      inquiriesCount,
      trainingsCount,
      managementReviewsCount
    ] = await Promise.all([
      Operator.find({}, 'totalAreaHectares').lean(),
      ICS.find({}, 'totalAreaHectares').lean(),
      Staff.countDocuments(),
      ApprovedInput.find({}, 'products').lean(),
      OperatorStatusRecord.countDocuments({ listType: 'suspended' }),
      OperatorStatusRecord.countDocuments({ listType: 'terminated' }),
      OperatorStatusRecord.countDocuments({ listType: 'discontinued' }),
      InspectionPlan.countDocuments(),
      GoverningBoard.countDocuments(),
      Banner.countDocuments(),
      Album.countDocuments(),
      Video.countDocuments(),
      Download.countDocuments(),
      FAQ.countDocuments(),
      Inquiry.countDocuments(),
      Training.countDocuments(),
      ManagementReview.countDocuments()
    ]);

    const opLand = ops.reduce((acc, curr) => acc + (Number(curr.totalAreaHectares) || 0), 0);
    const icsLand = icsDocs.reduce((acc, curr) => acc + (Number(curr.totalAreaHectares) || 0), 0);
    const approvedInputsCount = countApprovedInputProducts(inputDocs);

    const counts = {
      totalOperators: ops.length + icsDocs.length,
      individualFarmers: ops.length,
      growerGroups: icsDocs.length,
      suspendedCount,
      terminatedCount,
      discontinuedCount,
      inspectionPlansCount,
      governingBoardCount,
      staffCount,
      bannersCount,
      albumsCount,
      videosCount,
      downloadsCount,
      faqsCount,
      inquiriesCount,
      trainingsCount,
      managementReviewsCount,
      totalLandHectares: Math.round(opLand + icsLand),
      approvedInputs: approvedInputsCount,
      inputProducers: inputDocs.length
    };

    res.json({
      success: true,
      stats: buildStatsFromCounts({
        opLand,
        icsLand,
        individualFarmers: ops.length,
        growerGroups: icsDocs.length,
        approvedInputsCount,
        inputProducersCount: inputDocs.length
      }),
      counts
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getHomeData = async (req, res) => {
  try {
    const [
      banners,
      operators,
      ics,
      downloads,
      staffCount,
      inputDocs,
      homePageDoc,
      suspendedCount,
      terminatedCount,
      discontinuedCount,
      inspectionPlansCount,
      governingBoardCount
    ] = await Promise.all([
      Banner.find({}).sort({ order: 1, createdAt: 1 }).lean(),
      Operator.find({}).lean(),
      ICS.find({}).lean(),
      Download.find({}).lean(),
      Staff.countDocuments(),
      ApprovedInput.find({}, 'products').lean(),
      PageContent.findOne({ key: 'home-sections' }).lean(),
      OperatorStatusRecord.countDocuments({ listType: 'suspended' }),
      OperatorStatusRecord.countDocuments({ listType: 'terminated' }),
      OperatorStatusRecord.countDocuments({ listType: 'discontinued' }),
      InspectionPlan.countDocuments(),
      GoverningBoard.countDocuments()
    ]);

    const opLand = operators.reduce((acc, curr) => acc + (Number(curr.totalAreaHectares) || 0), 0);
    const icsLand = ics.reduce((acc, curr) => acc + (Number(curr.totalAreaHectares) || 0), 0);
    const approvedInputsCount = countApprovedInputProducts(inputDocs);

    const homeSectionsData = homePageDoc?.data || {};

    res.json({
      success: true,
      banners,
      operators,
      ics,
      downloads: downloads.map((doc) => ({
        id: String(doc.id || doc._id),
        _id: doc._id,
        title: doc.title,
        subtitle: doc.subtitle || '',
        category: doc.category || '',
        filesize: doc.filesize || '',
        fileUrl: doc.fileUrl || '',
        fileName: doc.fileName || '',
        mimeType: doc.mimeType || ''
      })),
      stats: buildStatsFromCounts({
        opLand,
        icsLand,
        individualFarmers: operators.length,
        growerGroups: ics.length,
        approvedInputsCount,
        inputProducersCount: inputDocs.length
      }),
      streams: homeSectionsData.streams || [],
      feeStructure: homeSectionsData.feeStructure || {},
      procedurePhases: homeSectionsData.procedurePhases || [],
      counts: {
        totalOperators: operators.length + ics.length,
        individualFarmers: operators.length,
        growerGroups: ics.length,
        suspendedCount,
        terminatedCount,
        discontinuedCount,
        inspectionPlansCount,
        governingBoardCount,
        staffCount,
        totalLandHectares: Math.round(opLand + icsLand),
        approvedInputs: approvedInputsCount,
        inputProducers: inputDocs.length
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.getBackup = async (req, res) => {
  try {
    const [
      operators,
      ics,
      staff,
      governingBoard,
      approvedInputs,
      banners,
      albums,
      downloads,
      inspectionPlans,
      faqs,
      inquiries,
      pageContents,
      siteConfig,
      statusRecords
    ] = await Promise.all([
      Operator.find({}).lean(),
      ICS.find({}).lean(),
      Staff.find({}).lean(),
      GoverningBoard.find({}).lean(),
      ApprovedInput.find({}).lean(),
      Banner.find({}).lean(),
      Album.find({}).lean(),
      Download.find({}).lean(),
      InspectionPlan.find({}).lean(),
      FAQ.find({}).lean(),
      Inquiry.find({}).lean(),
      PageContent.find({}).lean(),
      SiteConfig.findOne({ key: 'default' }).lean(),
      OperatorStatusRecord.find({}).lean()
    ]);

    res.json({
      success: true,
      data: {
        operators,
        ics,
        staff,
        governingBoard,
        approvedInputs,
        banners,
        albums,
        downloads,
        inspectionPlans,
        faqs,
        inquiries,
        pageContents,
        siteConfig: siteConfig?.config || {},
        statusRecords
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
};

exports.importBackup = async (req, res) => {
  res.status(400).json({
    success: false,
    message: 'JSON store import is disabled; manage records directly in MongoDB or via CMS.'
  });
};

exports.resetDatabase = async (req, res) => {
  res.status(400).json({
    success: false,
    message: 'Database JSON reset is disabled; MongoDB is the single source of truth.'
  });
};
