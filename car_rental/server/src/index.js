
const path = require('path');
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { connectDB, sequelize } = require('./config/db');

// Require all models to ensure schemas are recognized
require('./models/User');
require('./models/TestDrive');
require('./models/Favourite');
require('./models/Car');
require('./models/Dealer');
require('./models/Inquiry');

const authRoutes = require('./routes/authRoutes');
const testDriveRoutes = require('./routes/testDriveRoutes');
const favouriteRoutes = require('./routes/favouriteRoutes');
const userRoutes = require('./routes/userRoutes');
const dataRoutes = require('./routes/dataRoutes');
const assistantRoutes = require('./routes/assistantRoutes');

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'Mercedes-Benz experience backend online' });
});

app.get('/api', (req, res) => {
  res.json({
    message: 'Mercedes-Benz experience API',
    hint: 'Use path prefixes below; the Vite client uses base URL ending in /api.',
    routes: [
      'POST /api/auth/login',
      'POST /api/auth/signup',
      'GET /api/data/cars',
      'GET /api/data/dealers',
      'GET /api/users/me (auth)',
      'POST /api/assistant/chat',
    ],
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/test-drives', testDriveRoutes);
app.use('/api/favourites', favouriteRoutes);
app.use('/api/users', userRoutes);
app.use('/api/data', dataRoutes);
app.use('/api/assistant', assistantRoutes);

const PORT = process.env.PORT || 3000;

connectDB().then(async () => {
  // MSSQL + alter can generate invalid SQL for some constraints; use regular sync.
  await sequelize.sync();
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});
