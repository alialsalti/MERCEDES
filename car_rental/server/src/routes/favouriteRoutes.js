const express = require('express');
const auth = require('../middleware/auth');
const { addFavourite, getMyFavourites, removeFavourite } = require('../controllers/favouriteController');

const router = express.Router();

router.post('/', auth, addFavourite);
router.get('/', auth, getMyFavourites);
router.delete('/:carId', auth, removeFavourite);

module.exports = router;
