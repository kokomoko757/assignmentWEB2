const express = require('express');
const booksController = require('../controllers/books.controller');
const { validate } = require('../middleware/validate');
const { validateBook } = require('../models/books.model');

const router = express.Router();

// Routes for /api/books
router
  .route('/')
  .get(booksController.listBooks)
  .post(validate(validateBook, { isPatch: false }), booksController.createBook)
  .all((req, res) => {
    res.set('Allow', 'GET, POST');
    res.status(405).json({
      error: {
        status: 405,
        message: `Method ${req.method} not allowed on /api/books`,
      },
    });
  });

// Routes for /api/books/:id
router
  .route('/:id')
  .get(booksController.getBookById)
  .put(validate(validateBook, { isPatch: false }), booksController.replaceBook)
  .patch(validate(validateBook, { isPatch: true }), booksController.updateBook)
  .delete(booksController.deleteBook)
  .all((req, res) => {
    res.set('Allow', 'GET, PUT, PATCH, DELETE');
    res.status(405).json({
      error: {
        status: 405,
        message: `Method ${req.method} not allowed on /api/books/:id`,
      },
    });
  });

module.exports = router;
