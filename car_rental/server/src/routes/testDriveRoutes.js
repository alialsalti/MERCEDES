const express = require('express');
const auth = require('../middleware/auth');
const {
  createTestDrive,
  getMyTestDrives,
  getAllTestDrives,
  updateTestDriveStatus,
} = require('../controllers/testDriveController');

const router = express.Router();

router.post('/', auth, createTestDrive);
router.get('/mine', auth, getMyTestDrives);
router.get('/all', auth, getAllTestDrives);
router.patch('/:id/status', auth, updateTestDriveStatus);

module.exports = router;
