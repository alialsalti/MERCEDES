const User = require('../models/User');
const Dealer = require('../models/Dealer');
const bcrypt = require('bcrypt');
const { createToken } = require('./authController');
const isValidEmail = (email = '') => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
const normalizeText = (value = '') => value.trim().replace(/\s+/g, ' ');

const isMissingDealerPartnerColumn = (err) =>
  /dealerPartnerId|Invalid column/i.test(String(err?.original?.message || err?.message || ''));

const dealerRecordIdForUser = (userId) => `loc_${String(userId).replace(/-/g, '')}`;

/** Create or update the public dealers row from human-readable name + address */
const syncDealerLocation = async (user, locationName, locationAddress) => {
  const name = normalizeText(locationName);
  const address = normalizeText(locationAddress);

  if (!name || !address) {
    const err = new Error('LOCATION_REQUIRED');
    throw err;
  }

  let dealerId = user.dealerPartnerId;
  let dealer = dealerId ? await Dealer.findByPk(dealerId) : null;

  if (!dealer) {
    dealerId = dealerRecordIdForUser(user.id);
    dealer = await Dealer.findByPk(dealerId);
  }

  if (dealer) {
    await dealer.update({ name, address });
  } else {
    dealer = await Dealer.create({ id: dealerId, name, address });
  }

  user.dealerPartnerId = dealerId;
  return dealer;
};

const loadUserByPk = async (id, { withPartner = true } = {}) => {
  if (!withPartner) {
    const user = await User.findByPk(id, {
      attributes: ['id', 'name', 'email', 'role', 'password', 'createdAt', 'updatedAt'],
    });
    return { user, partnerColumn: false };
  }
  try {
    const user = await User.findByPk(id, {
      attributes: ['id', 'name', 'email', 'role', 'dealerPartnerId', 'password', 'createdAt', 'updatedAt'],
    });
    return { user, partnerColumn: true };
  } catch (err) {
    if (!isMissingDealerPartnerColumn(err)) throw err;
    return loadUserByPk(id, { withPartner: false });
  }
};

const getProfile = async (req, res) => {
  try {
    const { user } = await loadUserByPk(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    const json = user.toJSON();
    if (!Object.prototype.hasOwnProperty.call(json, 'dealerPartnerId')) json.dealerPartnerId = null;

    let dealerLocation = null;
    if (user.role === 'dealer' && json.dealerPartnerId) {
      const dealer = await Dealer.findByPk(json.dealerPartnerId);
      if (dealer) {
        dealerLocation = { name: dealer.name, address: dealer.address };
      }
    }

    res.json({
      id: json.id,
      name: json.name,
      email: json.email,
      role: json.role,
      dealerPartnerId: json.dealerPartnerId ?? null,
      dealerLocation,
      createdAt: json.createdAt,
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ message: 'Could not fetch profile' });
  }
};

const updateProfile = async (req, res) => {
  const name = typeof req.body.name === 'string' ? normalizeText(req.body.name) : '';
  const email = typeof req.body.email === 'string' ? normalizeText(req.body.email).toLowerCase() : '';
  try {
    const { user, partnerColumn } = await loadUserByPk(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    if (!name || !email) {
      return res.status(400).json({ message: 'Name and email are required' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please enter a valid email address' });
    }

    const existingUser = await User.findOne({ where: { email }, attributes: ['id', 'email'] });
    if (existingUser && existingUser.id !== user.id) {
      return res.status(409).json({ message: 'Email already in use' });
    }

    user.name = name;
    user.email = email;

    let dealerLocation = null;

    const hasLocationFields =
      Object.prototype.hasOwnProperty.call(req.body, 'dealerLocationName') ||
      Object.prototype.hasOwnProperty.call(req.body, 'dealerLocationAddress');

    if (partnerColumn && user.role === 'dealer' && hasLocationFields) {
      try {
        const dealer = await syncDealerLocation(
          user,
          req.body.dealerLocationName,
          req.body.dealerLocationAddress
        );
        dealerLocation = { name: dealer.name, address: dealer.address };
      } catch (err) {
        if (err.message === 'LOCATION_REQUIRED') {
          return res.status(400).json({
            message: 'Showroom name and street address are required for your dealer location',
          });
        }
        throw err;
      }
    } else if (
      partnerColumn &&
      user.role === 'dealer' &&
      Object.prototype.hasOwnProperty.call(req.body, 'dealerPartnerId')
    ) {
      const raw = req.body.dealerPartnerId;
      const trimmed = raw === null || raw === undefined ? '' : normalizeText(String(raw));
      if (trimmed) {
        const partner = await Dealer.findByPk(trimmed);
        if (!partner) {
          return res.status(400).json({ message: 'Dealer location not found' });
        }
        user.dealerPartnerId = trimmed;
        dealerLocation = { name: partner.name, address: partner.address };
      } else {
        user.dealerPartnerId = null;
      }
    } else if (user.role === 'dealer' && user.dealerPartnerId) {
      const dealer = await Dealer.findByPk(user.dealerPartnerId);
      if (dealer) dealerLocation = { name: dealer.name, address: dealer.address };
    }

    await user.save();

    if (user.role === 'dealer' && user.dealerPartnerId && !dealerLocation) {
      const dealer = await Dealer.findByPk(user.dealerPartnerId);
      if (dealer) dealerLocation = { name: dealer.name, address: dealer.address };
    }

    res.json({
      message: 'Profile updated',
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        dealerPartnerId: user.dealerPartnerId,
        dealerLocation,
      },
      token: createToken(user),
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Could not update profile' });
  }
};

const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ message: 'Current and new passwords are required' });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ message: 'New password must be at least 6 characters' });
  }

  try {
    const { user } = await loadUserByPk(req.user.id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) return res.status(401).json({ message: 'Current password is incorrect' });

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ message: 'Could not change password' });
  }
};

module.exports = { getProfile, updateProfile, changePassword };
