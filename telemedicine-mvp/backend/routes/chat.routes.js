const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chat.controller');
const { ensureAuthenticated } = require('../middlewares/auth.middleware');

// GET /chat/:id - Open chat with a specific user
router.get('/:id', ensureAuthenticated, async (req, res) => {
    try {
        const User = require('../models/User.model');
        const Message = require('../models/Message.model');

        const activeChatId = req.params.id;
        const activeChat = await User.findById(activeChatId);

        // Fetch messages between admin and this user
        const messages = await Message.find({
            $or: [
                { sender: req.user._id, receiver: activeChatId },
                { sender: activeChatId, receiver: req.user._id }
            ]
        }).sort({ createdAt: 1 });

        // For the sidebar list (Contacts), let's just list this active user for now 
        // or functionality to list all recently chatted users could be added later.
        // To match the UI expectation, we pass 'contacts' as an array.
        // We can fetch all doctors to populate the list if we want.
        const contacts = await User.find({ role: 'doctor' });

        res.render('pages/chat', {
            layout: 'layouts/dashboard',
            user: req.user,
            activeChat,
            contacts,
            messages,
            recipientId: activeChatId // Keep for backward compatibility if needed
        });
    } catch (err) {
        console.error(err);
        res.redirect('/admin/dashboard');
    }
});

// POST /api/chat
router.post('/', ensureAuthenticated, chatController.handleChat);

module.exports = router;
