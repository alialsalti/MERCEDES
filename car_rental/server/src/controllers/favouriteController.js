const Favourite = require('../models/Favourite');

const addFavourite = async (req, res) => {
  const { carId, carName, carPrice, carImage } = req.body;
  if (!carId || !carName) {
    return res.status(400).json({ message: 'carId and carName are required' });
  }

  try {
    const [fav, created] = await Favourite.findOrCreate({
      where: { userId: req.user.id, carId },
      defaults: { carName, carPrice, carImage },
    });

    if (!created) {
      return res.status(200).json({ message: 'Already saved', favourite: fav });
    }

    res.status(201).json({ message: 'Car saved', favourite: fav });
  } catch (error) {
    console.error('Add favourite error:', error);
    res.status(500).json({ message: 'Could not save car' });
  }
};

const getMyFavourites = async (req, res) => {
  try {
    const favs = await Favourite.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']],
    });
    res.json(favs);
  } catch (error) {
    console.error('Get favourites error:', error);
    res.status(500).json({ message: 'Could not fetch favourites' });
  }
};

const removeFavourite = async (req, res) => {
  const { carId } = req.params;
  try {
    const deleted = await Favourite.destroy({
      where: { userId: req.user.id, carId },
    });

    if (!deleted) return res.status(404).json({ message: 'Not found' });
    res.json({ message: 'Removed from favourites' });
  } catch (error) {
    console.error('Remove favourite error:', error);
    res.status(500).json({ message: 'Could not remove favourite' });
  }
};

module.exports = { addFavourite, getMyFavourites, removeFavourite };
