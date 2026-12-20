const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema({
  title: { type: String, required: [true, 'Please provide a book title.'], trim: true },
  author: { type: String, required: [true, 'Please provide an author.'], trim: true },
  genre: { type: String, trim: true, default: 'Fiction' },
  price: { type: Number, required: [true, 'Please provide a price.'], min: [0, 'Price cannot be negative.'] },
  publishedDate: { type: Date },
  inStock: { type: Boolean, default: true },
  description: { type: String, trim: true, default: '' },
  coverColor: { type: String, trim: true, default: '#e8dfcf' },
  featured: { type: Boolean, default: false }
}, { timestamps: true, versionKey: false });

bookSchema.index({ title: 'text', author: 'text', genre: 'text' });
module.exports = mongoose.model('Book', bookSchema);
