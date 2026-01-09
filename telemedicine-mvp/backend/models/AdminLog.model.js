const mongoose = require('mongoose');

const adminLogSchema = new mongoose.Schema({
    admin: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    action: {
        type: String,
        required: true,
        enum: ['VERIFY_DOCTOR', 'REJECT_DOCTOR', 'SUSPEND_DOCTOR', 'SCHEDULE_MEETING', 'LOGIN', 'OTHER']
    },
    target: {
        type: mongoose.Schema.Types.ObjectId, // Can be DoctorProfile id or User id
        ref: 'User'
    },
    details: String,
    ipAddress: String,
    timestamp: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('AdminLog', adminLogSchema);
