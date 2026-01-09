const Message = require('../models/Message.model');
const User = require('../models/User.model'); // Ensure User model is required if needed for validation

exports.handleChat = async (req, res) => {
    try {
        const { receiverId, message } = req.body;

        if (!message || !receiverId) {
            // If ajax, return json error. If form submit, maybe flash error?
            // For now, assuming form submit based on chat.ejs
            // res.status(400).send('Message and recipient required');
            return res.redirect('back');
        }

        await Message.create({
            sender: req.user._id,
            receiver: receiverId,
            content: message
        });

        // Redirect back to the specific chat
        res.redirect(`/chat/${receiverId}`);

    } catch (error) {
        console.error('Chat Error:', error);
        res.redirect('back');
    }
};
