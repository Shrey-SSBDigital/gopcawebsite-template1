const mongoose = require('mongoose');
const dns = require('dns');

let connectPromise = null;

async function connectDB() {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  if (connectPromise) {
    return connectPromise;
  }

  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error('MONGO_URI environment variable is not configured.');
  }

  if (mongoUri.startsWith('mongodb+srv://') && !process.env.VERCEL) {
    try {
      dns.setServers(['8.8.8.8', '1.1.1.1']);
    } catch (e) {}
  }

  connectPromise = mongoose
    .connect(mongoUri, {
      serverSelectionTimeoutMS: 10000
    })
    .then(() => {
      console.log('✓ Connected to MongoDB');
    })
    .catch((err) => {
      connectPromise = null;
      throw err;
    });

  return connectPromise;
}

module.exports = {
  connectDB,
  isMongoConnected: () => mongoose.connection.readyState === 1
};
