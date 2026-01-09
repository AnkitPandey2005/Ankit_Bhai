const express = require('express');
const passport = require('passport');
const router = express.Router();
const { registerUser } = require('../controllers/auth.controller');

// @desc    Auth with Google
// @route   GET /auth/google
router.get('/google', passport.authenticate('google', { scope: ['profile', 'email'] }));

// @desc    Google auth callback
// @route   GET /auth/google/callback
router.get(
    '/google/callback',
    passport.authenticate('google', { failureRedirect: '/login' }),
    (req, res) => {
        // Successful authentication
        if (req.user.role === 'admin') {
            res.redirect('/admin/dashboard');
        } else if (req.user.role === 'doctor') {
            res.redirect('/doctor/dashboard');
        } else {
            res.redirect('/patient/dashboard'); // Default
        }
    }
);

// @desc    Login Page
// @route   GET /login
router.get('/login', (req, res) => {
    if (req.user) {
        return req.user.role === 'doctor' ? res.redirect('/doctor/dashboard') : res.redirect('/patient/dashboard');
    }
    res.render('pages/login', { layout: 'layouts/auth' });
});

// @desc    Signup Page
// @route   GET /signup
router.get('/signup', (req, res) => {
    if (req.user) {
        return req.user.role === 'doctor' ? res.redirect('/doctor/dashboard') : res.redirect('/patient/dashboard');
    }
    res.render('pages/signup', { layout: 'layouts/auth' });
});

// @desc    Process Login
// @route   POST /login
router.post('/login', (req, res, next) => {
    passport.authenticate('local', {
        failureRedirect: '/login', // TODO: Add flash messages
    }, (err, user, info) => {
        if (err) return next(err);
        if (!user) return res.redirect('/login');
        req.logIn(user, (err) => {
            if (err) return next(err);
            if (user.role === 'admin') return res.redirect('/admin/dashboard');
            if (user.role === 'doctor') return res.redirect('/doctor/dashboard');
            return res.redirect('/patient/dashboard');
        });
    })(req, res, next);
});

// @desc    Process Signup
// @route   POST /signup
router.post('/signup', registerUser);

// @desc    Logout User
// @route   GET /logout
router.get('/logout', (req, res, next) => {
    req.logout((err) => {
        if (err) { return next(err); }
        res.redirect('/');
    });
});

module.exports = router;
