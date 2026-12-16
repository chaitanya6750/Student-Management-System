const mongoose = require('mongoose');

async function connectDatabase(uri = process.env.MONGODB_URI) {
  if (!uri) {
    throw new Error('Set MONGODB_URI in Render Environment Variables.');
  }

  try {
    await mongoose.connect(uri);
    console.log('Connected to MongoDB.');
  } catch (error) {
    throw new Error(`MongoDB connection failed: ${error.message}`);
  }
}

module.exports = connectDatabase;
