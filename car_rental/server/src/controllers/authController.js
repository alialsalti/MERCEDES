const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

/** DB may not have users.dealerPartnerId yet — avoid selecting missing column */
const findUserByEmail = async (email) => {
  try {
    return await User.findOne({ where: { email } });
  } catch (err) {
    const msg = String(err?.original?.message || err?.message || '');
    if (!/dealerPartnerId|Invalid column/i.test(msg)) throw err;
    return User.findOne({
      where: { email },
      attributes: ['id', 'name', 'email', 'password', 'role'],
    });
  }
};

const createToken = (user) => {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
      ...(user.dealerPartnerId ? { dealerPartnerId: user.dealerPartnerId } : {}),
    },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );
};

const normalizeEmail = (email = '') => email.trim().toLowerCase();
const normalizeName = (name = '') => name.trim().replace(/\s+/g, ' ');

const signup = async (req, res) => {
  const { role } = req.body;
  const name = normalizeName(req.body.name);
  const email = normalizeEmail(req.body.email);
  const password = typeof req.body.password === 'string' ? req.body.password : '';

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email, and password are required' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: 'Please enter a valid email address' });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  }

  try {
    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return res.status(409).json({ message: 'Email already in use' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create(
      {
        name,
        email,
        password: hashedPassword,
        role: role === 'dealer' ? 'dealer' : 'customer',
      },
      { fields: ['name', 'email', 'password', 'role'] }
    );

    const token = createToken(user);
    res.status(201).json({
      message: 'Account created',
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      token,
    });
  } catch (error) {
    console.error('Signup error', error.message, error.original?.message, error.stack);
    res.status(500).json({ message: 'Could not create account' });
  }
};

const login = async (req, res) => {
  const email = normalizeEmail(req.body.email);
  const password = typeof req.body.password === 'string' ? req.body.password : '';

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ message: 'Please enter a valid email address' });
  }

  try {
    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = createToken(user);
    res.json({
      message: 'Login successful',
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
      token,
    });
  } catch (error) {
    console.error('Login error', error);
    res.status(500).json({ message: 'Could not log in' });
  }
};

module.exports = { signup, login, createToken };
