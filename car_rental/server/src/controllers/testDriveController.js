const TestDrive = require('../models/TestDrive');
const isValidEmail = (email = '') => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const normalizeText = (value = '') => value.trim().replace(/\s+/g, ' ');

const createTestDrive = async (req, res) => {
  if (req.user.role !== 'customer') {
    return res.status(403).json({ message: 'Only customers can book test drives' });
  }

  const modelId = normalizeText(req.body.modelId);
  const modelName = normalizeText(req.body.modelName);
  const dealerId = normalizeText(req.body.dealerId);
  const dealerName = normalizeText(req.body.dealerName);
  const date = req.body.date;
  const time = normalizeText(req.body.time);
  const color = normalizeText(req.body.color);
  const firstName = normalizeText(req.body.firstName);
  const lastName = normalizeText(req.body.lastName);
  const email = normalizeText(req.body.email).toLowerCase();
  const phone = normalizeText(req.body.phone);

  if (!modelId || !dealerId || !date || !time || !firstName || !lastName || !email || !phone) {
    return res.status(400).json({ message: 'All fields are required' });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ message: 'Please enter a valid email address' });
  }
  if (new Date(date) < new Date(new Date().toDateString())) {
    return res.status(400).json({ message: 'Test drive date cannot be in the past' });
  }

  try {
    const testDrive = await TestDrive.create({
      userId: req.user.id,
      modelId,
      modelName: modelName || modelId,
      dealerId,
      dealerName: dealerName || dealerId,
      date,
      time,
      color: color || 'Manufaktur Alpine Grey Solid',
      firstName,
      lastName,
      email,
      phone,
    });

    res.status(201).json({ message: 'Test drive booked', testDrive });
  } catch (error) {
    console.error('Create test drive error:', error);
    res.status(500).json({ message: 'Could not book test drive' });
  }
};

const getMyTestDrives = async (req, res) => {
  try {
    const drives = await TestDrive.findAll({
      where: { userId: req.user.id },
      order: [['date', 'DESC']],
    });
    res.json(drives);
  } catch (error) {
    console.error('Get test drives error:', error);
    res.status(500).json({ message: 'Could not fetch test drives' });
  }
};

const getAllTestDrives = async (req, res) => {
  if (req.user.role !== 'dealer') {
    return res.status(403).json({ message: 'Dealer access required' });
  }

  try {
    const drives = await TestDrive.findAll({
      order: [['date', 'ASC']],
    });
    res.json(drives);
  } catch (error) {
    console.error('Get all test drives error:', error);
    res.status(500).json({ message: 'Could not fetch test drives' });
  }
};

const updateTestDriveStatus = async (req, res) => {
  if (req.user.role !== 'dealer') {
    return res.status(403).json({ message: 'Dealer access required' });
  }

  const { id } = req.params;
  const { status } = req.body;

  if (!['pending', 'confirmed', 'completed', 'cancelled'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }

  try {
    const drive = await TestDrive.findByPk(id);
    if (!drive) return res.status(404).json({ message: 'Test drive not found' });

    drive.status = status;
    await drive.save();
    res.json({ message: 'Status updated', testDrive: drive });
  } catch (error) {
    console.error('Update test drive error:', error);
    res.status(500).json({ message: 'Could not update test drive' });
  }
};

module.exports = { createTestDrive, getMyTestDrives, getAllTestDrives, updateTestDriveStatus };
