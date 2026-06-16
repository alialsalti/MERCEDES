const express = require('express');
const auth = require('../middleware/auth');
const { getProfile, updateProfile, changePassword } = require('../controllers/userController');

const router = express.Router();

router.get('/me', auth, getProfile);
router.put('/me', auth, updateProfile);
router.put('/me/password', auth, changePassword);

module.exports = router;
