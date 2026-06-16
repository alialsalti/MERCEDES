const express = require('express');
const { getCars, getFeaturedCars, getDealers, getInquiries, getDealerStats, addCar, updateCar, deleteCar, getDealerCars } = require('../controllers/dataController');
const auth = require('../middleware/auth');

const router = express.Router();

router.get('/cars', getCars);
router.get('/cars/featured', getFeaturedCars);
router.get('/dealers', getDealers);
router.get('/inquiries', auth, getInquiries);
router.get('/stats', auth, getDealerStats);

// Dealer car management endpoints
router.get('/my-cars', auth, getDealerCars);
router.post('/cars', auth, addCar);
router.put('/cars/:id', auth, updateCar);
router.delete('/cars/:id', auth, deleteCar);

module.exports = router;
