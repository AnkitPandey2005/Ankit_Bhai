const express = require('express');
const router = express.Router();
const { ensureAuthenticated, ensureDoctor } = require('../middlewares/auth.middleware');
const { ensureDoctorVerified } = require('../middleware/admin.middleware');
const doctorController = require('../controllers/doctor.controller');
const messageController = require('../controllers/message.controller'); // Reuse message controller

router.get('/dashboard', ensureAuthenticated, ensureDoctor, doctorController.getDashboard);
router.get('/appointments', ensureAuthenticated, ensureDoctor, ensureDoctorVerified, doctorController.getAppointments);
router.get('/patients', ensureAuthenticated, ensureDoctor, ensureDoctorVerified, doctorController.getPatients);
router.get('/settings', ensureAuthenticated, ensureDoctor, doctorController.getSettings);
router.get('/messages', ensureAuthenticated, ensureDoctor, ensureDoctorVerified, messageController.getMessagesPage);

module.exports = router;
