require('dotenv').config();

const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../app');
const User = require('../models/User');
const { seedStudents } = require('./seedStudents');

async function startInMemory() {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
    process.env.JWT_SECRET = 'local-dev-secret-change-in-production-at-least-32-chars';
  }

  const mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  process.env.MONGODB_URI = uri;

  await seedStudents();

  const demoAdminEmail = 'admin@example.com';
  const existingAdmin = await User.findOne({ email: demoAdminEmail });
  if (!existingAdmin) {
    await User.create({
      name: 'System Administrator',
      email: demoAdminEmail,
      password: 'AdminDemo123!',
      role: 'Admin'
    });
  }

  const port = Number(process.env.PORT) || 3000;
  const server = app.listen(port, '0.0.0.0', () => {
    console.log(`Demo admin for local testing: ${demoAdminEmail} / AdminDemo123!`);
    console.log(`Student Management System running on http://localhost:${port}`);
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
