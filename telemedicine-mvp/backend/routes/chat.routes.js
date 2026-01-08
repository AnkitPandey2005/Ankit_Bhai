const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chat.controller');
const { ensureAuthenticated } = require('../middlewares/auth.middleware');

// POST /api/chat
router.post('/', ensureAuthenticated, chatController.handleChat);

module.exports = router;
