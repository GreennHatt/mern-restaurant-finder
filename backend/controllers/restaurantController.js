const Restaurant = require('../models/Restaurant');
const paginate = require('../utils/paginate');
const { uploadImage, deleteImage } = require('../utils/uploadImage');

const getRestaurants = async (req, res, next) => {
  try {
    const { q, category, categories, minRating, minPrice, maxPrice, page = 1, limit = 10 } = req.query;

    const filter = {};

    if (q) filter.$text = { $search: q };
    if (category) filter.category = category;
    if (categories) filter.category = { $in: categories.split(',') };
    if (minRating) filter.rating = { $gte: Number(minRating) };
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    const sort = q ? { score: { $meta: 'textScore' } } : { createdAt: -1 };
    const projection = q ? { score: { $meta: 'textScore' } } : {};

    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.max(1, Number(limit) || 10);
    const skip = (pageNum - 1) * limitNum;

    const [data, total] = await Promise.all([
      Restaurant.find(filter, projection)
        .populate('category', 'name')
        .skip(skip)
        .limit(limitNum)
        .sort(sort),
      Restaurant.countDocuments(filter)
    ]);

    res.status(200).json({
      data,
      pagination: { total, page: pageNum, limit: limitNum, totalPages: Math.max(1, Math.ceil(total / limitNum)) }
    });
  } catch (err) {
    next(err);
  }
};

const getNearbyRestaurants = async (req, res, next) => {
  try {
    const { lat, lng, maxDistance = 5000 } = req.query;
    if (!lat || !lng) {
      return res.status(400).json({ message: 'lat and lng query params are required' });
    }

    const restaurants = await Restaurant.find({
      location: {
        $near: {
          $geometry: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
          $maxDistance: Number(maxDistance)
        }
      }
    }).populate('category', 'name');

    res.status(200).json({ data: restaurants });
  } catch (err) {
    next(err);
  }
};

const getRestaurantById = async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id).populate('category', 'name');
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });
    res.status(200).json({ data: restaurant });
  } catch (err) {
    next(err);
  }
};

const createRestaurant = async (req, res, next) => {
  try {
    const { name, description, address, category, price, lat, lng } = req.body;
    if (!name) return res.status(400).json({ message: 'Restaurant name is required' });

    const restaurant = await Restaurant.create({
      name,
      description,
      address,
      category: category || undefined,
      price: price || 0,
      owner: req.user._id,
      location: lat && lng ? { type: 'Point', coordinates: [Number(lng), Number(lat)] } : undefined
    });

    res.status(201).json({ data: restaurant });
  } catch (err) {
    next(err);
  }
};

const updateRestaurant = async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });

    if (String(restaurant.owner) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this restaurant' });
    }

    Object.assign(restaurant, req.body);
    await restaurant.save();

    res.status(200).json({ data: restaurant });
  } catch (err) {
    next(err);
  }
};

const deleteRestaurant = async (req, res, next) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });

    if (String(restaurant.owner) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this restaurant' });
    }

    if (restaurant.imagePublicId) await deleteImage(restaurant.imagePublicId);
    await restaurant.deleteOne();

    res.status(200).json({ message: 'Restaurant deleted' });
  } catch (err) {
    next(err);
  }
};

const uploadRestaurantImage = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const restaurant = await Restaurant.findById(req.params.id);
    if (!restaurant) return res.status(404).json({ message: 'Restaurant not found' });

    if (String(restaurant.owner) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this restaurant' });
    }

    if (restaurant.imagePublicId) await deleteImage(restaurant.imagePublicId);

    const result = await uploadImage(req.file.buffer, req.file.originalname);
    restaurant.imageUrl = result.secure_url;
    restaurant.imagePublicId = result.public_id;
    await restaurant.save();

    res.status(200).json({ message: 'Image uploaded', data: restaurant });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getRestaurants,
  getNearbyRestaurants,
  getRestaurantById,
  createRestaurant,
  updateRestaurant,
  deleteRestaurant,
  uploadRestaurantImage
};
