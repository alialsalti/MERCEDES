const { Op } = require('sequelize');
const Car = require('../models/Car');
const Dealer = require('../models/Dealer');
const Inquiry = require('../models/Inquiry');
const TestDrive = require('../models/TestDrive');
const User = require('../models/User');

const normKey = (v) => String(v ?? '').trim().toLowerCase();

const VALID_CAR_CATEGORIES = ['Electric', 'Sedan', 'SUV', 'AMG'];

const normalizeCategory = (value) => {
  const trimmed = String(value ?? '').trim();
  const match = VALID_CAR_CATEGORIES.find((c) => c.toLowerCase() === trimmed.toLowerCase());
  return match || null;
};

/**
 * Cars / test drives may use users.id or dealers.id as dealerId — match both.
 * rawKeys: exact values for SQL IN (must match DB casing).
 * normKeys: lowercase strings for JS ownership compare (GUID case mismatch).
 */
const getDealerInventoryKeys = async (req) => {
  let user;
  try {
    user = await User.findByPk(req.user.id, { attributes: ['id', 'dealerPartnerId'] });
  } catch (err) {
    const msg = String(err?.original?.message || err?.message || '');
    if (!/dealerPartnerId|Invalid column/i.test(msg)) throw err;
    user = await User.findByPk(req.user.id, { attributes: ['id'] });
  }
  if (!user) {
    const r = String(req.user.id);
    return { rawKeys: [r], normKeys: [normKey(r)] };
  }
  const raw = [user.id, user.dealerPartnerId].filter((x) => x != null && x !== '').map(String);
  const rawKeys = [...new Set(raw)];
  const normKeys = [...new Set(rawKeys.map(normKey))];
  return { rawKeys, normKeys };
};

const carOwnedByDealer = async (req, car) => {
  if (!car || car.dealerId == null || car.dealerId === '') return false;
  const { normKeys } = await getDealerInventoryKeys(req);
  const carDealer = normKey(car.dealerId);
  return normKeys.some((k) => k === carDealer);
};

const requireDealer = (req, res) => {
  if (req.user.role !== 'dealer') {
    res.status(403).json({ message: 'Dealer access required' });
    return false;
  }
  return true;
};

const getCars = async (req, res) => {
  try {
    const cars = await Car.findAll();
    res.json(cars);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching cars' });
  }
};

const getFeaturedCars = async (req, res) => {
  try {
    const cars = await Car.findAll({ where: { isFeatured: true } });
    res.json(cars);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching featured cars' });
  }
};

const getDealers = async (req, res) => {
  try {
    const dealers = await Dealer.findAll();
    res.json(dealers);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching dealers' });
  }
};

const getInquiries = async (req, res) => {
  if (!requireDealer(req, res)) return;

  try {
    const inquiries = await Inquiry.findAll({ order: [['createdAt', 'DESC']] });
    res.json(inquiries);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching inquiries' });
  }
};

const getDealerStats = async (req, res) => {
  if (!requireDealer(req, res)) return;

  try {
    const { rawKeys: dealerKeys } = await getDealerInventoryKeys(req);

    // Get dealer's cars grouped by status
    const dealerCars = await Car.findAll({ where: { dealerId: { [Op.in]: dealerKeys } } });
    
    const inStockCars = dealerCars.filter(car => car.status === 'in_stock');
    const inTransitCars = dealerCars.filter(car => car.status === 'in_transit');
    const preOrderCars = dealerCars.filter(car => car.status === 'pre_order');

    // Calculate total inventory by summing quantities
    const inStockTotal = inStockCars.reduce((sum, car) => sum + (car.quantity || 0), 0);
    const inTransitTotal = inTransitCars.reduce((sum, car) => sum + (car.quantity || 0), 0);

    // Get dealer's test drives
    const dealerTestDrives = await TestDrive.findAll({ where: { dealerId: { [Op.in]: dealerKeys } } });
    const confirmedDrives = dealerTestDrives.filter(td => td.status === 'confirmed');
    const completedDrives = dealerTestDrives.filter(td => td.status === 'completed');

    // Build inventory stats dynamically
    const inventoryStats = [
      { icon: 'inventory_2', label: 'In Stock', value: inStockTotal.toString(), color: '' },
      { icon: 'local_shipping', label: 'In Transit', value: inTransitTotal.toString(), color: '' },
      { icon: 'bookmark', label: 'Available Models', value: dealerCars.length.toString(), color: 'gold' },
      { icon: 'event_available', label: 'Confirmed Drives', value: confirmedDrives.length.toString(), color: 'green' },
      { icon: 'sell', label: 'Completed Drives', value: completedDrives.length.toString(), color: 'green' },
    ];

    // Calculate popular models based on test drive bookings
    const modelBookingCounts = {};
    dealerTestDrives.forEach(td => {
      if (td.modelName) {
        modelBookingCounts[td.modelName] = (modelBookingCounts[td.modelName] || 0) + 1;
      }
    });

    // Sort by booking count and get top 4
    const popularModels = Object.entries(modelBookingCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([name, count]) => {
        // Calculate percentage based on total test drives
        const percentage = dealerTestDrives.length > 0 
          ? Math.round((count / dealerTestDrives.length) * 100) 
          : 0;
        return { name, pct: percentage };
      });

    // If no test drives yet, show dealer's car models instead
    if (popularModels.length === 0) {
      dealerCars.slice(0, 4).forEach(car => {
        popularModels.push({ name: car.name, pct: 0 });
      });
    }

    res.json({ inventoryStats, popularModels });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching stats' });
  }
};

const addCar = async (req, res) => {
  if (!requireDealer(req, res)) return;

  try {
    const { id, category, name, tagline, price, range, power, acc, image } = req.body;
    
    if (!id || !category || !name) {
      return res.status(400).json({ message: 'ID, category, and name are required' });
    }

    const normalizedCategory = normalizeCategory(category);
    if (!normalizedCategory) {
      return res.status(400).json({
        message: 'Category must be one of: Electric, Sedan, SUV, AMG',
      });
    }

    let owner;
    try {
      owner = await User.findByPk(req.user.id, { attributes: ['id', 'dealerPartnerId'] });
    } catch (err) {
      const msg = String(err?.original?.message || err?.message || '');
      if (!/dealerPartnerId|Invalid column/i.test(msg)) throw err;
      owner = await User.findByPk(req.user.id, { attributes: ['id'] });
    }
    const dealerId = owner?.dealerPartnerId || owner?.id || req.user.id;

    const car = await Car.create({
      id,
      dealerId,
      category: normalizedCategory,
      name,
      tagline,
      price,
      range,
      power,
      acc,
      image,
      isFeatured: false,
    });

    res.status(201).json(car);
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ message: 'Car ID already exists' });
    }
    res.status(500).json({ message: 'Error adding car' });
  }
};

const updateCar = async (req, res) => {
  if (!requireDealer(req, res)) return;

  try {
    const { id } = req.params;
    const car = await Car.findByPk(id);

    if (!car) {
      return res.status(404).json({ message: 'Car not found' });
    }

    if (!(await carOwnedByDealer(req, car))) {
      return res.status(403).json({
        message: 'Not authorized to update this car',
        hint: 'Save your showroom name and address under Settings → Dealer location, then add inventory again.',
      });
    }

    const { category, name, tagline, price, range, power, acc, image, quantity, status } = req.body;

    let normalizedCategory;
    if (category !== undefined) {
      normalizedCategory = normalizeCategory(category);
      if (!normalizedCategory) {
        return res.status(400).json({
          message: 'Category must be one of: Electric, Sedan, SUV, AMG',
        });
      }
    }

    await car.update({
      category: normalizedCategory ?? car.category,
      name: name ?? car.name,
      tagline: tagline ?? car.tagline,
      price: price ?? car.price,
      range: range ?? car.range,
      power: power ?? car.power,
      acc: acc ?? car.acc,
      image: image ?? car.image,
      ...(quantity !== undefined ? { quantity: Number(quantity) || 0 } : {}),
      ...(status && ['in_stock', 'in_transit', 'pre_order'].includes(status) ? { status } : {}),
    });

    res.json(car);
  } catch (error) {
    res.status(500).json({ message: 'Error updating car' });
  }
};

const deleteCar = async (req, res) => {
  if (!requireDealer(req, res)) return;

  try {
    const { id } = req.params;
    const car = await Car.findByPk(id);

    if (!car) {
      return res.status(404).json({ message: 'Car not found' });
    }

    if (!(await carOwnedByDealer(req, car))) {
      return res.status(403).json({
        message: 'Not authorized to delete this car',
        hint: 'Save your showroom name and address under Settings → Dealer location.',
      });
    }

    await car.destroy();
    res.json({ message: 'Car deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting car' });
  }
};

const getDealerCars = async (req, res) => {
  if (!requireDealer(req, res)) return;

  try {
    const { rawKeys } = await getDealerInventoryKeys(req);
    const cars = await Car.findAll({ where: { dealerId: { [Op.in]: rawKeys } } });
    res.json(cars);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching dealer cars' });
  }
};

module.exports = {
  getCars,
  getFeaturedCars,
  getDealers,
  getInquiries,
  getDealerStats,
  addCar,
  updateCar,
  deleteCar,
  getDealerCars,
};
