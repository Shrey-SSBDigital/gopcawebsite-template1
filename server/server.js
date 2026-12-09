const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const { connectDB } = require('./db');
const apiRouter = require('./routes/api');

dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '10mb' }));

if (!process.env.VERCEL && process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Lazy/cached DB connect middleware for serverless invocations
app.use(async (req, res, next) => {
  if (req.path === '/api/health' || req.path === '/' || req.path === '/api') {
    return next();
  }
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    res.status(503).json({
      success: false,
      error: err.message,
      message: `Database connection failed: ${err.message}`
    });
  }
});

// Serve uploaded documents from server/uploads (plus /tmp/uploads on Vercel)
const uploadsDir = path.join(__dirname, 'uploads');
try {
  if (!process.env.VERCEL && !fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }
} catch (e) {}
app.use('/uploads', express.static(uploadsDir));
if (process.env.VERCEL) {
  app.use('/uploads', express.static('/tmp/uploads'));
}

// Serve uploaded videos from server/videos (plus /tmp/videos on Vercel)
const videosDir = path.join(__dirname, 'videos');
try {
  if (!process.env.VERCEL && !fs.existsSync(videosDir)) {
    fs.mkdirSync(videosDir, { recursive: true });
  }
} catch (e) {}
app.use('/videos', express.static(videosDir));
if (process.env.VERCEL) {
  app.use('/videos', express.static('/tmp/videos'));
}

// Routes
app.use('/api', apiRouter);

// Fallback in case Vercel rewrite strips the /api prefix
app.use((req, res, next) => {
  if (req.path === '/' || req.path.startsWith('/api') || req.path.startsWith('/uploads') || req.path.startsWith('/videos')) {
    return next();
  }
  return apiRouter(req, res, next);
});

// Root greeting
app.get(['/', '/api'], (req, res) => {
  res.json({
    agency: 'Gujarat Organic Products Certification Agency (GOPCA)',
    portal: 'GOPCA MERN Backend API',
    status: 'online',
    endpoints: {
      health: '/api/health',
      stats: '/api/stats',
      operators: '/api/operators',
      inquiries: '/api/inquiries',
      inputs: '/api/inputs',
      downloads: '/api/downloads',
      staff: '/api/staff',
      farmers: '/api/farmers'
    }
  });
});

// Start Server when run directly
async function startServer() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`  GOPCA MERN Backend Server running on port ${PORT}`);
    console.log(`  API Health: http://localhost:${PORT}/api/health`);
    console.log(`====================================================`);
  });
}

if (require.main === module && process.env.NODE_ENV !== 'test' && !process.env.VERCEL) {
  startServer();
}

module.exports = app;
