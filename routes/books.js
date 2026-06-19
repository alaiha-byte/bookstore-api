const express = require('express');
const router = express.Router();
const Book = require('../models/Book');

// GET all books (with search + pagination)
router.get('/', async (req, res) => {
  try {
    const { author, genre, page = 1, limit = 10 } = req.query;
    const filter = {};
    if (author) filter.author = { $regex: author, $options: 'i' };
    if (genre)  filter.genre  = { $regex: genre,  $options: 'i' };

    const skip = (page - 1) * limit;
    const books = await Book.find(filter).skip(skip).limit(Number(limit));
    const total = await Book.countDocuments(filter);

    res.json({ total, page: Number(page), limit: Number(limit), books });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single book by ID
router.get('/:id', async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ error: 'Book not found' });
    res.json(book);
  } catch (err) {
    res.status(400).json({ error: 'Invalid ID format' });
  }
});

// POST add new book
router.post('/', async (req, res) => {
  try {
    const { title, author, price } = req.body;
    if (!title || !author || price === undefined) {
      return res.status(400).json({ error: 'title, author, and price are required' });
    }
    const book = new Book(req.body);
    await book.save();
    res.status(201).json(book);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT update book by ID
router.put('/:id', async (req, res) => {
  try {
    const { title, author, price } = req.body;
    if (!title || !author || price === undefined) {
      return res.status(400).json({ error: 'title, author, and price are required' });
    }
    const book = await Book.findByIdAndUpdate(
      req.params.id, req.body,
      { new: true, runValidators: true }
    );
    if (!book) return res.status(404).json({ error: 'Book not found' });
    res.json(book);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE book by ID
router.delete('/:id', async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) return res.status(404).json({ error: 'Book not found' });
    res.json({ message: 'Book deleted successfully' });
  } catch (err) {
    res.status(400).json({ error: 'Invalid ID format' });
  }
});

module.exports = router;