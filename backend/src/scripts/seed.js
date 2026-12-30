require('dotenv').config();
const mongoose = require('mongoose');
const Category = require('../models/Category');
const Product = require('../models/Product');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await Promise.all([Category.deleteMany({}), Product.deleteMany({})]);
  const categories = await Category.create([
    { name: 'Starters', description: 'Fresh starters' },
    { name: 'Main Course', description: 'Signature mains' },
    { name: 'Desserts', description: 'Sweet endings' },
    { name: 'Beverages', description: 'Refreshing drinks' }
  ]);
  await Product.create([
    { name: 'Truffle Paneer Tikka', description: 'Charred paneer, saffron yogurt and house spices.', price: 349, category: categories[0]._id, image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=900&q=80', isAvailable: true },
    { name: 'Royal Butter Chicken', description: 'Slow-cooked chicken in a silky tomato and cream gravy.', price: 499, category: categories[1]._id, image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=900&q=80', isAvailable: true },
    { name: 'Wild Mushroom Biryani', description: 'Fragrant basmati, roasted mushrooms and aromatic herbs.', price: 429, category: categories[1]._id, image: 'https://images.unsplash.com/photo-1563379091339-03246963d96c?auto=format&fit=crop&w=900&q=80', isAvailable: true },
    { name: 'Saffron Cheesecake', description: 'Creamy cheesecake with saffron and pistachio.', price: 279, category: categories[2]._id, image: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=900&q=80', isAvailable: true },
    { name: 'Rose & Cardamom Cooler', description: 'Fresh rose, cardamom and sparkling citrus.', price: 189, category: categories[3]._id, image: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=900&q=80', isAvailable: true }
  ]);
  console.log(`Seeded ${categories.length} categories and 5 products`);
  await mongoose.disconnect();
}

seed().catch(error => {
  console.error(error);
  process.exit(1);
});
