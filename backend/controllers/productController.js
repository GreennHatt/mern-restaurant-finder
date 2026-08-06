const Product = require('../models/Product');
const Restaurant = require('../models/Restaurant');
const paginate = require('../utils/paginate');
const { uploadImage, deleteImage } = require('../utils/uploadImage');

const getProducts = async (req, res, next) => {
  try {
    const { q, restaurant, category, page = 1, limit = 10 } = req.query;

    const filter = {};
    if (q) filter.$text = { $search: q };
    if (restaurant) filter.restaurant = restaurant;
    if (category) filter.category = category;

    const result = await paginate(Product, filter, {
      page,
      limit,
      populate: [{ path: 'restaurant', select: 'name' }, { path: 'category', select: 'name' }]
    });

    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};

const createProduct = async (req, res, next) => {
  try {
    const { name, description, price, restaurant, category } = req.body;
    if (!name || !price || !restaurant) {
      return res.status(400).json({ message: 'name, price, and restaurant are required' });
    }

    const restaurantDoc = await Restaurant.findById(restaurant);
    if (!restaurantDoc) return res.status(404).json({ message: 'Restaurant not found' });

    if (String(restaurantDoc.owner) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to add products to this restaurant' });
    }

    const product = await Product.create({ name, description, price, restaurant, category: category || undefined });
    res.status(201).json({ data: product });
  } catch (err) {
    next(err);
  }
};

const uploadProductImage = async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const product = await Product.findById(req.params.id).populate('restaurant');
    if (!product) return res.status(404).json({ message: 'Product not found' });

    if (String(product.restaurant.owner) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this product' });
    }

    if (product.imagePublicId) await deleteImage(product.imagePublicId);

    const result = await uploadImage(req.file.buffer, req.file.originalname);
    product.imageUrl = result.secure_url;
    product.imagePublicId = result.public_id;
    await product.save();

    res.status(200).json({ message: 'Image uploaded', data: product });
  } catch (err) {
    next(err);
  }
};

module.exports = { getProducts, createProduct, uploadProductImage };
