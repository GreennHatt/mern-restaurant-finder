const express = require('express');
const router = express.Router();
const {
  getRestaurants,
  getNearbyRestaurants,
  getRestaurantById,
  createRestaurant,
  updateRestaurant,
  deleteRestaurant,
  uploadRestaurantImage
} = require('../controllers/restaurantController');
const { auth } = require('../middleware/auth');
const upload = require('../config/multer');
const handleMulterError = require('../middleware/multerErrorHandler');

router.get('/', getRestaurants);
router.get('/nearby', getNearbyRestaurants);
router.get('/:id', getRestaurantById);
router.post('/', auth, createRestaurant);
router.put('/:id', auth, updateRestaurant);
router.delete('/:id', auth, deleteRestaurant);
router.post('/:id/image', auth, upload.single('image'), handleMulterError, uploadRestaurantImage);

module.exports = router;
