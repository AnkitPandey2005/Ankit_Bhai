const mongoose = require('mongoose');

const meetingSchema = new mongoose.Schema({
    host: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true // Admin
    },
    participant: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true // Doctor or other
    },
    startTime: {
        type: Date,
        required: true
    },
    link: {
        type: String,
        required: true
    },
    purpose: {
        type: String,
        enum: ['Verification', 'Interview', 'Support', 'Other'],
        default: 'Verification'
    },
    status: {
        type: String,
        enum: ['Scheduled', 'Completed', 'Cancelled'],
        default: 'Scheduled'
    },
    notes: String,
    uniqueCode: String, // For accessing the meeting if custom
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Meeting', meetingSchema);
