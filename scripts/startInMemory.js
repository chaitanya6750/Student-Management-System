if (process.env.NODE_ENV !== 'production') {
  require('dotenv').config();
}

const crypto = require('crypto');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../app');
const User = require('../models/User');
const { seedStudents } = require('./seedStudents');

async function startInMemory() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    process.env.JWT_SECRET = crypto.randomBytes(32).toString('hex');
  }

  const mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  process.env.MONGODB_URI = uri;

  await seedStudents();

  const demoAdminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
  const demoAdminPassword = process.env.ADMIN_PASSWORD || crypto.randomBytes(12).toString('base64url');
  const existingAdmin = await User.findOne({ email: demoAdminEmail });
  if (!existingAdmin) {
    await User.create({
      name: process.env.ADMIN_NAME || 'System Administrator',
      email: demoAdminEmail,
      password: demoAdminPassword,
      role: 'Admin'
    });
  }

  const PORT = process.env.PORT || 3000;
  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Demo admin for local testing: ${demoAdminEmail} / ${demoAdminPassword}`);
    console.log(`Student Management System running on port ${PORT}`);
  });

  const shutdown = (signal) => {
    console.log(`Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await mongoose.disconnect();
      await mongoServer.stop();
      process.exit(0);
    });
  };

  process.once('SIGINT', () => shutdown('SIGINT'));
  process.once('SIGTERM', () => shutdown('SIGTERM'));
}

startInMemory().catch((error) => {
  console.error(`Failed to start in-memory server: ${error.message}`);
  process.exitCode = 1;
});
