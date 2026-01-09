const User = require('../models/User.model');
const DoctorProfile = require('../models/DoctorProfile.model');
const Meeting = require('../models/Meeting.model');

// ... (Existing exports: getDashboard, getDoctors, etc.)

// @desc    Admin Analytics
// @route   GET /admin/analytics
exports.getAnalytics = async (req, res) => {
    try {
        // Mock data for trends (Real implementation needs proper aggregation over time)
        const doctorGrowth = [5, 8, 12, 15, 20, 25]; // last 6 months
        const patientGrowth = [20, 45, 80, 120, 180, 250];

        res.render('pages/admin/analytics', {
            layout: 'layouts/admin',
            user: req.user,
            page: 'analytics',
            data: {
                doctorGrowth,
                patientGrowth
            }
        });
    } catch (err) {
        console.error(err);
        res.redirect('/admin/dashboard');
    }
};

// @desc    Admin Settings
// @route   GET /admin/settings
exports.getSettings = async (req, res) => {
    res.render('pages/admin/settings', {
        layout: 'layouts/admin',
        user: req.user,
        page: 'settings'
    });
};
