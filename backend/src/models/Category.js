const mongoose = require('mongoose');

module.exports = mongoose.model('Category', new mongoose.Schema({
  name: { type: String, required: true, trim: true, unique: true, maxlength: 80 },
  description: { type: String, trim: true, maxlength: 500 },
  image: { type: String, trim: true },
  isActive: { type: Boolean, default: true }
}, { timestamps: true }));
