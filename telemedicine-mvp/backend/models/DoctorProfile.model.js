const mongoose = require('mongoose');

const doctorProfileSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    specialty: {
        type: String,
        required: true
    },
    experience: Number, // years
    hospital: String,
    bio: String,
    consultationFee: Number,
    qualification: String,
    registrationNumber: String,
    city: String,
    state: String,
    consultationType: {
        type: String,
        enum: ['Online', 'In-person', 'Both'],
        default: 'Online'
    },
    availabilityStatus: {
        type: String,
        enum: ['Available', 'Not Available'],
        default: 'Available'
    },
    availableTimeSlots: [String],
    rating: {
        type: Number,
        default: 0
    },
    availability: {
        days: [String], // ["Mon", "Tue"]
        hours: String // "10:00 AM - 5:00 PM"
    },
    verificationStatus: {
        type: String,
        enum: ['Pending', 'Verified', 'Rejected', 'Suspended'],
        default: 'Pending'
    },
    verificationNotes: String,
    documents: [{
        type: { type: String, enum: ['License', 'Degree', 'ID'] },
        url: String,
        status: { type: String, enum: ['Pending', 'Valid', 'Invalid'], default: 'Pending' },
        uploadedAt: { type: Date, default: Date.now }
    }],
    verifiedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
});

module.exports = mongoose.model('DoctorProfile', doctorProfileSchema);
