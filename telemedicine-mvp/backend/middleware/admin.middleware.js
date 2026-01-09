const DoctorProfile = require('../models/DoctorProfile.model');

module.exports = {
    ensureAdmin: (req, res, next) => {
        if (req.isAuthenticated() && req.user.role === 'admin') {
            return next();
        }
        req.flash('error_msg', 'Access denied. Administrator privileges required.');
        res.redirect('/login');
    },

    ensureDoctorVerified: async (req, res, next) => {
        if (!req.isAuthenticated()) return res.redirect('/login');

        if (req.user.role !== 'doctor') return next(); // Not a doctor, validation doesn't apply

        try {
            const profile = await DoctorProfile.findOne({ user: req.user._id });
            if (!profile || profile.verificationStatus !== 'Verified') {
                if (req.originalUrl === '/doctor/dashboard') return next(); // Allow basic dashboard

                // Allow profile edit or basic setup pages
                if (req.originalUrl.includes('/doctor/profile') || req.originalUrl.includes('/settings')) {
                    return next();
                }

                req.flash('error_msg', 'Your account is under verification. You cannot access this feature yet.');
                return res.redirect('/doctor/dashboard');
            }
            next();
        } catch (err) {
            console.error(err);
            res.redirect('/doctor/dashboard');
        }
    }
};
