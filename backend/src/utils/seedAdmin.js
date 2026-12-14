require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

/**
 * Seeds or promotes an administrator user from environment variables.
 * Usage: npm run seed:admin
 */
const seedAdmin = async () => {
  const name = process.env.ADMIN_NAME || 'CivicFix Administrator';
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.error('Please set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env before running seed:admin.');
    process.exit(1);
  }

  try {
    await connectDB();

    let admin = await User.findOne({ email });
    if (admin) {
      admin.role = 'admin';
      admin.name = name;
      await admin.save();
      console.log(`Existing user ${email} updated to admin role.`);
    } else {
      admin = await User.create({
        name,
        email,
        password,
        role: 'admin',
        locality: 'Municipal Headquarters',
      });
      console.log(`Admin account created for ${admin.email}.`);
    }
  } catch (error) {
    console.error('Admin seeding failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedAdmin();
