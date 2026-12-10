const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.join(__dirname, '..', '.env') });

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

/**
 * Trusted server-side script to create or promote an Admin user.
 * Usage:
 *   node scripts/createAdmin.js
 *   node scripts/createAdmin.js "Admin Name" "admin@example.com" "StrongPass123!"
 * Or via environment variables ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD.
 */
const createAdmin = async () => {
  const name = process.argv[2] || process.env.ADMIN_NAME || 'Store Admin';
  const email = (process.argv[3] || process.env.ADMIN_EMAIL || 'admin@vervecart.com')
    .trim()
    .toLowerCase();
  const password = process.argv[4] || process.env.ADMIN_PASSWORD || 'Admin@12345';

  try {
    await connectDB();

    if (password.length < 6) {
      throw new Error('Admin password must be at least 6 characters long.');
    }

    let user = await User.findOne({ email }).select('+password');

    if (user) {
      user.name = name.trim();
      user.role = 'admin';
      if (process.argv[4] || process.env.ADMIN_PASSWORD) {
        user.password = password;
      }
      await user.save();
      console.log(`Updated existing user "${email}" with role "admin".`);
    } else {
      user = await User.create({
        name: name.trim(),
        email,
        password,
        role: 'admin',
      });
      console.log(`Created new admin account: ${user.email}`);
    }

    console.log('Admin account ready:');
    console.log(`  Email: ${email}`);
    console.log(`  Role:  admin`);
  } catch (error) {
    console.error('Error creating admin:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

createAdmin();
