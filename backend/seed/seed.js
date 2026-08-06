// throwaway seed data, run with `npm run seed`
require('dotenv').config();
const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');
const Category = require('../models/Category');
const Restaurant = require('../models/Restaurant');
const Product = require('../models/Product');

const run = async () => {
  await connectDB();
  console.log('Seeding database...');

  await Promise.all([
    User.deleteMany({}),
    Category.deleteMany({}),
    Restaurant.deleteMany({}),
    Product.deleteMany({})
  ]);

  const owner = await User.create({
    name: 'Demo Owner',
    email: 'owner@example.com',
    password: 'password123',
    role: 'admin'
  });

  const categories = await Category.insertMany([
    { name: 'Fast Food' },
    { name: 'Fine Dining' },
    { name: 'Cafe' },
    { name: 'Bakery' }
  ]);

  const restaurants = await Restaurant.insertMany([
    {
      name: 'Green Leaf Bistro',
      description: 'Farm-to-table dishes in a cozy setting',
      address: '123 Main St',
      category: categories[1]._id,
      owner: owner._id,
      rating: 4.5,
      price: 3,
      location: { type: 'Point', coordinates: [73.7215, 33.0117] } // Jhelum, Punjab
    },
    {
      name: 'Quick Bite Burgers',
      description: 'Fast, affordable burgers and fries',
      address: '45 Market Rd',
      category: categories[0]._id,
      owner: owner._id,
      rating: 4.0,
      price: 1,
      location: { type: 'Point', coordinates: [73.7300, 33.0150] }
    },
    {
      name: 'Morning Brew Cafe',
      description: 'Coffee, pastries, and a quiet place to work',
      address: '9 Park Ave',
      category: categories[2]._id,
      owner: owner._id,
      rating: 4.8,
      price: 2,
      location: { type: 'Point', coordinates: [73.7180, 33.0090] }
    }
  ]);

  await Product.insertMany([
    { name: 'Grilled Salmon', description: 'With seasonal vegetables', price: 18.5, restaurant: restaurants[0]._id, category: categories[1]._id },
    { name: 'Classic Cheeseburger', description: 'Beef patty, cheddar, house sauce', price: 6.5, restaurant: restaurants[1]._id, category: categories[0]._id },
    { name: 'Cappuccino', description: 'Double shot espresso with steamed milk', price: 3.5, restaurant: restaurants[2]._id, category: categories[2]._id }
  ]);

  console.log('Seed complete:');
  console.log(`  Demo login: owner@example.com / password123`);
  console.log(`  ${categories.length} categories, ${restaurants.length} restaurants, 3 products`);

  await disconnectDB();
  process.exit(0);
};

run().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
