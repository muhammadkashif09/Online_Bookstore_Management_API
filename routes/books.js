const express = require('express');
const mongoose = require('mongoose');
const Book = require('../models/Book');

const router = express.Router();
const validId = (id) => mongoose.isValidObjectId(id);

router.get('/', async (req, res, next) => {
  try {
    if (mongoose.connection.readyState !== 1) return res.status(503).json({ success: false, message: 'The catalogue is unavailable until MongoDB connects. Configure MONGODB_URI and restart the server.' });
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(req.query.limit, 10) || 12));
    const filter = {};
    for (const field of ['author', 'genre']) if (typeof req.query[field] === 'string' && req.query[field].trim()) filter[field] = { $regex: req.query[field].trim(), $options: 'i' };
    if (req.query.inStock === 'true' || req.query.inStock === 'false') filter.inStock = req.query.inStock === 'true';
    if (req.query.search && typeof req.query.search === 'string') filter.$text = { $search: req.query.search.trim() };
    const [books, total] = await Promise.all([
      Book.find(filter).sort({ featured: -1, createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Book.countDocuments(filter)
    ]);
    res.json({ success: true, count: books.length, total, page, pages: Math.ceil(total / limit), data: books });
  } catch (error) { next(error); }
});

router.get('/:id', async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ success: false, message: 'The book ID is not valid.' });
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ success: false, message: 'Book not found.' });
    res.json({ success: true, data: book });
  } catch (error) { next(error); }
});

router.post('/', async (req, res, next) => {
  try {
    const { title, author, price } = req.body;
    if (!title?.trim?.() || !author?.trim?.() || price === undefined || price === '') return res.status(400).json({ success: false, message: 'Title, author and price are required.' });
    const book = await Book.create(req.body);
    res.status(201).json({ success: true, message: 'Book added to the catalogue.', data: book });
  } catch (error) { next(error); }
});

router.put('/:id', async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ success: false, message: 'The book ID is not valid.' });
    const { title, author, price } = req.body;
    if (!title?.trim?.() || !author?.trim?.() || price === undefined || price === '') return res.status(400).json({ success: false, message: 'Title, author and price are required when updating a book.' });
    const book = await Book.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!book) return res.status(404).json({ success: false, message: 'Book not found.' });
    res.json({ success: true, message: 'Book updated.', data: book });
  } catch (error) { next(error); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ success: false, message: 'The book ID is not valid.' });
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) return res.status(404).json({ success: false, message: 'Book not found.' });
    res.json({ success: true, message: 'Book removed from the catalogue.', data: book });
  } catch (error) { next(error); }
});

module.exports = router;
