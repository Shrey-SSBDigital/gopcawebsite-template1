const mongoose = require('mongoose');
const dns = require('dns');

let connected = false;

async function connectDB() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('MONGO_URI environment variable is required to connect to MongoDB.');
  }

  if (mongoUri.startsWith('mongodb+srv://') && !process.env.VERCEL) {
    try {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
    } catch (e) {}
  }

  await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 5000
  });
  connected = true;
  console.log(`✓ Connected to MongoDB at ${mongoUri}`);
}

module.exports = {
  connectDB,
  isMongoConnected: () => connected && mongoose.connection.readyState === 1
};
