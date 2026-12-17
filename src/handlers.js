const crypto = require('crypto');
const { readAll, writeAll } = require('./storage');
const { validateBook } = require('./validate');
const { sendJson, sendError, sendNoContent, parseBody } = require('./utils');

async function getApiInfo(req, res) {
  sendJson(res, 200, {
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

async function listBooks(req, res, url) {
  const books = await readAll();
  const authorFilter = url.searchParams.get('author');

  if (authorFilter !== null && authorFilter.trim() !== '') {
    const target = authorFilter.trim().toLowerCase();
    const filtered = books.filter(
      (book) => typeof book.author === 'string' && book.author.toLowerCase() === target
    );
    return sendJson(res, 200, {
      count: filtered.length,
      data: filtered,
    });
  }

  sendJson(res, 200, {
    count: books.length,
    data: books,
  });
}

async function getBookById(req, res, url, id) {
  const books = await readAll();
  const book = books.find((item) => item.id === id);

  if (!book) {
    return sendError(res, 404, `Book with id '${id}' not found`);
  }

  sendJson(res, 200, { data: book });
}

async function createBook(req, res) {
  let body;
  try {
    body = await parseBody(req);
  } catch (err) {
    return sendError(res, err.statusCode || 400, err.message);
  }

  const { isValid, errors, data } = validateBook(body, { isPatch: false });
  if (!isValid) {
    return sendError(res, 400, 'Validation failed', errors);
  }

  const now = new Date().toISOString();
  const newBook = {
    id: crypto.randomUUID(),
    title: data.title,
    author: data.author,
    year: data.year,
    isRead: data.isRead,
    createdAt: now,
    updatedAt: now,
  };

  const books = await readAll();
  books.push(newBook);
  await writeAll(books);

  sendJson(res, 201, { data: newBook }, { Location: `/api/books/${newBook.id}` });
}

async function replaceBook(req, res, url, id) {
  const books = await readAll();
  const index = books.findIndex((item) => item.id === id);

  // Check existence first (404), then body (400)
  if (index === -1) {
    return sendError(res, 404, `Book with id '${id}' not found`);
  }

  let body;
  try {
    body = await parseBody(req);
  } catch (err) {
    return sendError(res, err.statusCode || 400, err.message);
  }

  const { isValid, errors, data } = validateBook(body, { isPatch: false });
  if (!isValid) {
    return sendError(res, 400, 'Validation failed', errors);
  }

  const existing = books[index];
  const updatedBook = {
    id: existing.id,
    title: data.title,
    author: data.author,
    year: data.year,
    isRead: data.isRead,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  };

  books[index] = updatedBook;
  await writeAll(books);

  sendJson(res, 200, { data: updatedBook });
}

async function updateBook(req, res, url, id) {
  const books = await readAll();
  const index = books.findIndex((item) => item.id === id);

  // Check existence first (404), then body (400)
  if (index === -1) {
    return sendError(res, 404, `Book with id '${id}' not found`);
  }

  let body;
  try {
    body = await parseBody(req);
  } catch (err) {
    return sendError(res, err.statusCode || 400, err.message);
  }

  const { isValid, errors, data } = validateBook(body, { isPatch: true });
  if (!isValid) {
    return sendError(res, 400, 'Validation failed', errors);
  }

  const existing = books[index];
  const updatedBook = {
    ...existing,
    ...data,
    id: existing.id,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  };

  books[index] = updatedBook;
  await writeAll(books);

  sendJson(res, 200, { data: updatedBook });
}

async function deleteBook(req, res, url, id) {
  const books = await readAll();
  const index = books.findIndex((item) => item.id === id);

  if (index === -1) {
    return sendError(res, 404, `Book with id '${id}' not found`);
  }

  books.splice(index, 1);
  await writeAll(books);

  sendNoContent(res);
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
