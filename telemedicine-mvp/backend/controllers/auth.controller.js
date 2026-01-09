const User = require('../models/User.model');
const bcrypt = require('bcrypt');

// @desc    Register new user
// @route   POST /signup
exports.registerUser = async (req, res) => {
    const { name, email, password, role } = req.body;

    try {
        let user = await User.findOne({ email: email.toLowerCase() });

        if (user) {
            // User exists
            return res.render('pages/signup', {
                layout: 'layouts/auth',
                error: 'User already exists'
            });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        user = await User.create({
            name,
            email: email.toLowerCase(),
            password: hashedPassword,
            role: role || 'patient'
        });

        // Create Doctor Profile if role is doctor
        if (role === 'doctor') {
            const DoctorProfile = require('../models/DoctorProfile.model');
            await DoctorProfile.create({
                user: user._id,
                specialty: 'General', // Default, to be updated by doctor
                verificationStatus: 'Pending'
            });
        }

        req.login(user, (err) => {
            if (err) {
                console.error(err);
                return res.redirect('/login');
            }
            if (user.role === 'doctor') {
                res.redirect('/doctor/dashboard');
            } else {
                res.redirect('/patient/dashboard');
            }
        });

    } catch (err) {
        console.error(err);
        res.render('pages/signup', {
            layout: 'layouts/auth',
            error: 'Server error'
        });
    }
};
