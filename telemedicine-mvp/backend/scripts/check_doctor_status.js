const mongoose = require('mongoose');
const User = require('../models/User.model');
const DoctorProfile = require('../models/DoctorProfile.model');
require('dotenv').config({ path: './backend/.env' });

const checkDoctor = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to DB');

        const doctors = await User.find({ role: 'doctor' });
        console.log(`Found ${doctors.length} doctors.`);

        for (const doc of doctors) {
            const profile = await DoctorProfile.findOne({ user: doc._id });
            console.log(`Doctor: ${doc.name} (${doc.email})`);
            console.log(`  User.isVerified: ${doc.isVerified}`);
            if (profile) {
                console.log(`  Profile.verificationStatus: ${profile.verificationStatus}`);
            } else {
                console.log(`  Profile: MISSING`);
            }
        }
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

checkDoctor();
