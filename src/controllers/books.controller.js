const BooksModel = require('../models/books.model');

/**
 * GET /
 * Returns student information, variant details, and available endpoints.
 */
async function getApiInfo(req, res) {
  res.status(200).json({
    data: {
      fullName: 'Тажмаганбетов Ерайдын',
      group: 'SE-2533',
      studentId: '254501',
      variant: 1,
      resource: 'Books',
      basePath: '/api/books',
      endpoints: [
        'GET /',
        'GET /api/books',
        'GET /api/books?author=<author>',
        'GET /api/books/:id',
        'POST /api/books',
        'PUT /api/books/:id',
        'PATCH /api/books/:id',
        'DELETE /api/books/:id',
      ],
    },
  });
}

/**
 * GET /api/books
 * Retrieves all books, optionally filtered by author.
 */
async function listBooks(req, res) {
  const authorQuery = req.query.author;
  let books;

  if (typeof authorQuery === 'string' && authorQuery.trim() !== '') {
    books = await BooksModel.findByAuthor(authorQuery);
  } else {
    books = await BooksModel.findAll();
  }

  res.status(200).json({
    count: books.length,
    data: books,
  });
}

/**
 * GET /api/books/:id
 * Retrieves a single book by ID.
 */
async function getBookById(req, res) {
  const book = await BooksModel.findById(req.params.id);
  if (!book) {
    return res.status(404).json({
      error: {
        status: 404,
        message: `Book with id '${req.params.id}' not found`,
      },
    });
  }

  res.status(200).json({
    data: book,
  });
}

/**
 * POST /api/books
 * Creates a new book using pre-validated data from validation middleware.
 */
async function createBook(req, res) {
  const newBook = await BooksModel.create(req.validatedData);
  res.status(201)
    .location(`/api/books/${newBook.id}`)
    .json({
      data: newBook,
    });
}

/**
 * PUT /api/books/:id
 * Replaces an existing book completely.
 */
async function replaceBook(req, res) {
  const updatedBook = await BooksModel.replace(req.params.id, req.validatedData);
  if (!updatedBook) {
    return res.status(404).json({
      error: {
        status: 404,
        message: `Book with id '${req.params.id}' not found`,
      },
    });
  }

  res.status(200).json({
    data: updatedBook,
  });
}

/**
 * PATCH /api/books/:id
 * Partially updates an existing book.
 */
async function updateBook(req, res) {
  const updatedBook = await BooksModel.update(req.params.id, req.validatedData);
  if (!updatedBook) {
    return res.status(404).json({
      error: {
        status: 404,
        message: `Book with id '${req.params.id}' not found`,
      },
    });
  }

  res.status(200).json({
    data: updatedBook,
  });
}

/**
 * DELETE /api/books/:id
 * Deletes a book by ID and returns 204 No Content.
 */
async function deleteBook(req, res) {
  const removed = await BooksModel.remove(req.params.id);
  if (!removed) {
    return res.status(404).json({
      error: {
        status: 404,
        message: `Book with id '${req.params.id}' not found`,
      },
    });
  }

  res.status(204).end();
}

module.exports = {
  getApiInfo,
  listBooks,
  getBookById,
  createBook,
  replaceBook,
  updateBook,
  deleteBook,
};
