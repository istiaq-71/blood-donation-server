const mongoose = require('mongoose');
require('dotenv').config();
const User = require('../models/User');

// Default Admin Credentials
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@blooddonation.com';
const ADMIN_NAME = process.env.ADMIN_NAME || 'System Admin';
const ADMIN_BLOOD_GROUP = process.env.ADMIN_BLOOD_GROUP || 'O+';
const ADMIN_DISTRICT = process.env.ADMIN_DISTRICT || 'Dhaka';
const ADMIN_UPAZILA = process.env.ADMIN_UPAZILA || 'Dhanmondi';

async function seedAdmin() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB');

    // Check if admin already exists
    const existingAdmin = await User.findOne({ email: ADMIN_EMAIL });
    if (existingAdmin) {
      // Update to admin if not already
      if (existingAdmin.role !== 'admin') {
        existingAdmin.role = 'admin';
        existingAdmin.status = 'active';
        await existingAdmin.save();
        console.log('✅ Existing user updated to admin role');
      } else {
        console.log('ℹ️  Admin user already exists');
      }
      console.log('\n📋 Admin Credentials:');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log(`Email: ${ADMIN_EMAIL}`);
      console.log(`Role: Admin`);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('\n⚠️  Note: You need to register this email in Firebase first!');
      console.log('Then login with Firebase to access admin dashboard.\n');
      await mongoose.disconnect();
      return;
    }

    // Create new admin user
    const admin = new User({
      email: ADMIN_EMAIL,
      name: ADMIN_NAME,
      bloodGroup: ADMIN_BLOOD_GROUP,
      district: ADMIN_DISTRICT,
      upazila: ADMIN_UPAZILA,
      password: 'firebase_authenticated',
      role: 'admin',
      status: 'active',
      firebaseUID: ''
    });

    await admin.save();
    console.log('✅ Admin user created successfully!');
    console.log('\n📋 Admin Credentials:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`Email: ${ADMIN_EMAIL}`);
    console.log(`Name: ${ADMIN_NAME}`);
    console.log(`Role: Admin`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('\n⚠️  IMPORTANT:');
    console.log('1. Register this email in Firebase Authentication');
    console.log('2. Use Firebase login to access admin dashboard');
    console.log('3. Password is managed by Firebase\n');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding admin:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
}

seedAdmin();



