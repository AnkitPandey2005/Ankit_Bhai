const Appointment = require('../models/Appointment.model');
const MedicalReport = require('../models/MedicalReport.model');
const User = require('../models/User.model');
const DoctorProfile = require('../models/DoctorProfile.model'); // Added
const Meeting = require('../models/Meeting.model'); // Added

module.exports = {
    getDashboard: async (req, res) => {
        try {
            // Fetch stats
            const totalPatients = await Appointment.distinct('patient').countDocuments();
            const appointmentsToday = await Appointment.countDocuments({
                doctor: req.user._id,
                date: {
                    $gte: new Date(new Date().setHours(0, 0, 0, 0)), // Start of today
                    $lt: new Date(new Date().setHours(23, 59, 59, 999)) // End of today
                }
            });
            const pendingRequests = await Appointment.countDocuments({ doctor: req.user._id, status: 'pending' });

            // Fetch recent appointments
            const recentAppointments = await Appointment.find({ doctor: req.user._id })
                .populate('patient', 'name email')
                .sort({ date: -1 })
                .limit(5);

            // Fetch upcoming Admin Meetings
            const adminMeetings = await Meeting.find({
                participant: req.user._id,
                startTime: { $gte: new Date() }
            }).sort({ startTime: 1 });

            res.render('pages/doctor-dashboard', {
                layout: 'layouts/dashboard',
                user: req.user,
                stats: {
                    totalPatients,
                    appointmentsToday,
                    pendingRequests
                },
                appointments: recentAppointments,
                adminMeetings // Passed to view
            });
        } catch (err) {
            console.error(err);
            res.redirect('/login');
        }
    },

    getAppointments: async (req, res) => {
        try {
            const appointments = await Appointment.find({ doctor: req.user._id })
                .populate('patient', 'name email')
                .sort({ date: 1 });

            res.render('pages/doctor-appointments', {
                layout: 'layouts/dashboard',
                user: req.user,
                appointments
            });
        } catch (err) {
            console.error(err);
            res.status(500).send('Error in getAppointments: ' + err.message);
        }
    },

    getPatients: async (req, res) => {
        try {
            const uniquePatientIds = await Appointment.find({ doctor: req.user._id }).distinct('patient');
            const patientList = await User.find({ _id: { $in: uniquePatientIds } });

            res.render('pages/doctor-patients', {
                layout: 'layouts/dashboard',
                user: req.user,
                patients: patientList
            });
        } catch (err) {
            console.error(err);
            res.status(500).send('Error in getPatients: ' + err.message);
        }
    },

    getSettings: async (req, res) => {
        res.render('pages/doctor-settings', {
            layout: 'layouts/dashboard',
            user: req.user
        });
    },

    // For Patients to find doctors
    getAllDoctors: async (req, res) => {
        try {
            // Critical Secure Logic: Filter by Verified Status in DoctorProfile
            // First find Verified Profiles
            const verifiedProfiles = await DoctorProfile.find({ verificationStatus: 'Verified' }).select('user specialty');
            const verifiedUserIds = verifiedProfiles.map(p => p.user);

            // Then fetch Users matching those IDs
            const doctors = await User.find({
                _id: { $in: verifiedUserIds },
                role: 'doctor'
            }).select('name email role profileImage'); // Add profileImage

            // Map back specialty if needed
            const doctorData = doctors.map(doc => {
                const profile = verifiedProfiles.find(p => p.user.toString() === doc._id.toString());
                return {
                    ...doc.toObject(),
                    specialty: profile ? profile.specialty : 'General',
                    rating: 5.0 // Mock or fetch real
                };
            });

            res.render('pages/doctors', {
                layout: 'layouts/dashboard',
                user: req.user,
                doctors: doctorData
            });
        } catch (err) {
            console.error(err);
            res.redirect('/patient/dashboard');
        }
    }
};
