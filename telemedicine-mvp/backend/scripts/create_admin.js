const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../models/User.model');

dotenv.config({ path: '../.env' }); // Adjust path if needed

const makeAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('MongoDB Connected');

        const email = process.argv[2];
        if (!email) {
            console.log('Please provide an email address. Usage: node create_admin.js <email>');
            process.exit(1);
        }

        const user = await User.findOne({ email });
        if (!user) {
            console.log(`User with email ${email} not found.`);
            process.exit(1);
        }

        user.role = 'admin';
        await user.save();
        console.log(`SUCCESS: User ${user.name} (${email}) is now an Administrator.`);

        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

makeAdmin();
