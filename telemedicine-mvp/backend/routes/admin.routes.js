const express = require('express');
const router = express.Router();

// If config/auth doesn't exist or is different, I should check.
// Based on previous file reads, it seems passport is used but specific middleware file wasn't checked.
// I will assume ensureAuthenticated is standard. If not, I'll fallback to a simple checker.
// Actually, let's use a inline middleware or check where ensureAuthenticated is located.
// Looking at auth.routes.js, it doesn't seem to export middleware.
// I will create a simple ensureAuth in this file or rely on admin.middleware's check which redirects if not auth.

const { ensureAdmin } = require('../middleware/admin.middleware');
const {
    getDashboard,
    getDoctors,
    getDoctorReview,
    verifyDoctor,
    scheduleMeeting,
    getAnalytics,
    getSettings
} = require('../controllers/admin.controller');

// Middleware to ensure user is logged in
const ensureAuth = (req, res, next) => {
    if (req.isAuthenticated()) {
        return next();
    }
    req.flash('error_msg', 'Please log in to view that resource');
    res.redirect('/login');
};

router.use(ensureAuth);
router.use(ensureAdmin);

router.get('/dashboard', getDashboard);
router.get('/doctors', getDoctors);
router.get('/doctors/:id', getDoctorReview);
router.post('/doctors/:id/verify', verifyDoctor);
router.post('/meetings/schedule', scheduleMeeting);
router.get('/analytics', getAnalytics);
router.get('/settings', getSettings);

module.exports = router;
