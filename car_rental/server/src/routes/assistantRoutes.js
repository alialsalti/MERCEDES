const express = require('express');
const auth = require('../middleware/auth');
const optionalAuth = require('../middleware/optionalAuth');
const { chat, recommend, listingHelp } = require('../controllers/assistantController');

const router = express.Router();

router.post('/chat', optionalAuth, chat);
router.post('/recommend', recommend);
router.post('/listing-help', auth, listingHelp);

module.exports = router;
