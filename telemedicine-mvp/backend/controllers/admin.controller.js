const User = require('../models/User.model');
const DoctorProfile = require('../models/DoctorProfile.model');
const Meeting = require('../models/Meeting.model');

// @desc    Admin Dashboard
// @route   GET /admin/dashboard
exports.getDashboard = async (req, res) => {
    try {
        const totalDoctors = await User.countDocuments({ role: 'doctor' });
        const doctorProfiles = await DoctorProfile.find();

        const pending = doctorProfiles.filter(p => p.verificationStatus === 'Pending').length;
        const verified = doctorProfiles.filter(p => p.verificationStatus === 'Verified').length;
        const rejected = doctorProfiles.filter(p => p.verificationStatus === 'Rejected').length;

        // Recent 5 verifications (mock or real if we tracked history, here using updated profiles)
        const recentActivity = await DoctorProfile.find().sort({ _id: -1 }).limit(5).populate('user', 'name email');

        res.render('pages/admin/dashboard', {
            layout: 'layouts/admin',
            user: req.user,
            stats: { totalDoctors, pending, verified, rejected },
            recentActivity
        });
    } catch (err) {
        console.error(err);
        res.render('error/500');
    }
};

// @desc    Get All Doctors
// @route   GET /admin/doctors
exports.getDoctors = async (req, res) => {
    try {
        // Fetch all users with role doctor
        const doctorUsers = await User.find({ role: 'doctor' }).sort({ createdAt: -1 });

        // Ensure profiles exist for all of them
        const doctorProfiles = [];
        for (const user of doctorUsers) {
            let profile = await DoctorProfile.findOne({ user: user._id });
            if (!profile) {
                // Auto-create missing profile
                profile = await DoctorProfile.create({
                    user: user._id,
                    specialty: 'General Physician',
                    verificationStatus: 'Pending'
                });
            }
            // Populate user manually since we have it
            profile.user = user;
            doctorProfiles.push(profile);
        }

        res.render('pages/admin/doctors', {
            layout: 'layouts/admin',
            user: req.user,
            doctors: doctorProfiles
        });
    } catch (err) {
        console.error(err);
        res.render('error/500');
    }
};

// @desc    Get Doctor Review Page
// @route   GET /admin/doctors/:id
exports.getDoctorReview = async (req, res) => {
    try {
        const doctor = await DoctorProfile.findById(req.params.id).populate('user');
        if (!doctor) {
            req.flash('error_msg', 'Doctor not found');
            return res.redirect('/admin/doctors');
        }

        const meetings = await Meeting.find({ participant: doctor.user._id }).sort({ startTime: -1 });

        res.render('pages/admin/doctor-review', {
            layout: 'layouts/admin',
            user: req.user,
            doctor,
            meetings
        });
    } catch (err) {
        console.error(err);
        res.redirect('/admin/doctors');
    }
};

// @desc    Update Verification Status
// @route   POST /admin/doctors/:id/verify
exports.verifyDoctor = async (req, res) => {
    try {
        const { status, remarks } = req.body; // status: 'Verified' | 'Rejected' | 'Suspended'

        const doctor = await DoctorProfile.findById(req.params.id);
        if (!doctor) return res.status(404).send('Doctor not found');

        doctor.verificationStatus = status;
        doctor.verificationNotes = remarks;
        doctor.verifiedBy = req.user._id;

        // Also update User.isVerified flag for broader usage
        if (status === 'Verified') {
            await User.findByIdAndUpdate(doctor.user, { isVerified: true });
        } else {
            await User.findByIdAndUpdate(doctor.user, { isVerified: false });
        }

        await doctor.save();

        req.flash('success_msg', `Doctor has been ${status}`);
        res.redirect(`/admin/doctors/${req.params.id}`);
    } catch (err) {
        console.error(err);
        req.flash('error_msg', 'Error updating status');
        res.redirect(`/admin/doctors/${req.params.id}`);
    }
};

// @desc    Schedule Meeting
// @route   POST /admin/meetings/schedule
exports.scheduleMeeting = async (req, res) => {
    try {
        const { doctorId, date, time, link, purpose } = req.body;

        const meeting = new Meeting({
            host: req.user._id,
            participant: doctorId,
            startTime: new Date(`${date}T${time}`),
            link,
            purpose
        });

        await meeting.save();
        req.flash('success_msg', 'Meeting scheduled successfully');

        // Find profile to redirect back
        const profile = await DoctorProfile.findOne({ user: doctorId });
        res.redirect(`/admin/doctors/${profile._id}`);
    } catch (err) {
        console.error(err);
        req.flash('error_msg', 'Could not schedule meeting');
        res.redirect('back');
    }
};

// @desc    Admin Analytics
// @route   GET /admin/analytics
exports.getAnalytics = async (req, res) => {
    try {
        // 1. Key Metrics
        const totalPatients = await User.countDocuments({ role: 'patient' });
        const totalDoctors = await User.countDocuments({ role: 'doctor' });
        // Assuming Appointment model exists and has status 'verified' or 'completed'
        // If Appointment model not imported, I need to check imports. It wasn't in previous view.
        // It seems Appointment isn't imported in admin.controller.js. I need to add it.
        // For now, I'll focus on User stats if Appointment is missing, but better to add it.
        const Appointment = require('../models/Appointment.model');
        const completedAppointments = await Appointment.countDocuments({ status: { $in: ['verified', 'completed'] } });

        // 2. Aggregation for User Growth (Last 6 Months)
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
        sixMonthsAgo.setDate(1); // Start of that month

        const growthAggregation = async (role) => {
            return await User.aggregate([
                {
                    $match: {
                        role: role,
                        createdAt: { $gte: sixMonthsAgo }
                    }
                },
                {
                    $group: {
                        _id: { $month: "$createdAt" },
                        count: { $sum: 1 }
                    }
                },
                { $sort: { "_id": 1 } }
            ]);
        };

        const patientGrowthData = await growthAggregation('patient');
        const doctorGrowthData = await growthAggregation('doctor');

        // Map aggregation to array [Jan, Feb...] logic
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const currentMonth = new Date().getMonth();
        const labels = [];
        const patientGrowth = [];
        const doctorGrowth = [];

        for (let i = 5; i >= 0; i--) {
            const d = new Date();
            d.setMonth(currentMonth - i);
            const monIdx = d.getMonth();
            labels.push(monthNames[monIdx]);

            // Find count for this month (monIdx + 1 because Mongo $month is 1-based)
            const p = patientGrowthData.find(g => g._id === monIdx + 1);
            const doc = doctorGrowthData.find(g => g._id === monIdx + 1);

            patientGrowth.push(p ? p.count : 0);
            doctorGrowth.push(doc ? doc.count : 0);
        }

        // 3. Doctor Distribution (Specialties)
        // Need to aggregate DoctorProfile
        const specialtyDist = await DoctorProfile.aggregate([
            { $group: { _id: "$specialty", count: { $sum: 1 } } }
        ]);

        const specialtyLabels = specialtyDist.map(s => s._id || 'General');
        const specialtyData = specialtyDist.map(s => s.count);

        res.render('pages/admin/analytics', {
            layout: 'layouts/admin',
            user: req.user,
            page: 'analytics',
            data: {
                labels, // Time labels
                patientGrowth,
                doctorGrowth,
                specialtyLabels,
                specialtyData,
                metrics: {
                    totalPatients,
                    totalDoctors,
                    completedAppointments
                }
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
