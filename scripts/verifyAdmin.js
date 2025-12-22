const mongoose = require('mongoose');
require('dotenv').config();
const User = require('../models/User');

async function verifyAdmin() {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ Connected to MongoDB\n');

    const adminEmail = 'admin@blooddonation.com';
    const user = await User.findOne({ email: adminEmail });

    if (!user) {
      console.log('❌ Admin user not found in database!');
      console.log('Run: node scripts/seedAdmin.js\n');
      await mongoose.disconnect();
      return;
    }

    console.log('📋 Admin User Details:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`Email: ${user.email}`);
    console.log(`Name: ${user.name}`);
    console.log(`Role: ${user.role}`);
    console.log(`Status: ${user.status}`);
    console.log(`Firebase UID: ${user.firebaseUID || 'Not set'}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

    if (user.role !== 'admin') {
      console.log('⚠️  Role is not "admin"! Updating...');
      user.role = 'admin';
      user.status = 'active';
      await user.save();
      console.log('✅ Role updated to "admin"\n');
    } else {
      console.log('✅ Role is correctly set to "admin"\n');
    }

    if (!user.firebaseUID) {
      console.log('⚠️  Firebase UID is not set.');
      console.log('This will be set automatically when you login with Firebase.\n');
    } else {
      console.log('✅ Firebase UID is set\n');
    }

    console.log('🎯 Next Steps:');
    console.log('1. Login to application with:');
    console.log('   Email: admin@blooddonation.com');
    console.log('   Password: Admin@123456 (or your Firebase password)');
    console.log('2. You should see admin dashboard after login');
    console.log('3. Check "All Users" page to verify admin access\n');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
}

verifyAdmin();

