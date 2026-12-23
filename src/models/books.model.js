const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, '..', '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'books.json');
const ALLOWED_FIELDS = ['title', 'author', 'year', 'isRead'];

/**
 * Ensures the data directory and books.json file exist.
 */
async function ensureDataFile() {
  try {
    await fs.access(DATA_FILE);
  } catch (err) {
    if (err.code === 'ENOENT') {
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.writeFile(DATA_FILE, '[]', 'utf8');
    } else {
      throw err;
    }
  }
}

/**
 * Reads all books from the JSON file.
 * @returns {Promise<Array>} Array of book objects.
 */
async function findAll() {
  await ensureDataFile();
  const content = await fs.readFile(DATA_FILE, 'utf8');
  if (!content.trim()) {
    return [];
  }
  return JSON.parse(content);
}

/**
 * Writes records to the JSON file.
 * @param {Array} records
 */
async function writeAll(records) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(records, null, 2), 'utf8');
}

/**
 * Finds books filtered by author (case-insensitive exact match).
 * @param {string} authorName
 * @returns {Promise<Array>}
 */
async function findByAuthor(authorName) {
  const books = await findAll();
  if (!authorName || typeof authorName !== 'string') {
    return books;
  }
  const target = authorName.trim().toLowerCase();
  return books.filter(
    (book) => typeof book.author === 'string' && book.author.toLowerCase() === target
  );
}

/**
 * Finds a book by ID.
 * @param {string} id
 * @returns {Promise<Object|null>}
 */
async function findById(id) {
  const books = await findAll();
  return books.find((book) => book.id === id) || null;
}

/**
 * Creates a new book record.
 * @param {Object} bookData
 * @returns {Promise<Object>} The created book.
 */
async function create(bookData) {
  const now = new Date().toISOString();
  const newBook = {
    id: crypto.randomUUID(),
    title: bookData.title,
    author: bookData.author,
    year: bookData.year,
    isRead: bookData.isRead,
    createdAt: now,
    updatedAt: now,
  };

  const books = await findAll();
  books.push(newBook);
  await writeAll(books);
  return newBook;
}

/**
 * Replaces an entire book record (PUT).
 * @param {string} id
 * @param {Object} bookData
 * @returns {Promise<Object|null>}
 */
async function replace(id, bookData) {
  const books = await findAll();
  const index = books.findIndex((book) => book.id === id);
  if (index === -1) {
    return null;
  }

  const existing = books[index];
  const updatedBook = {
    id: existing.id,
    title: bookData.title,
    author: bookData.author,
    year: bookData.year,
    isRead: bookData.isRead,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  };

  books[index] = updatedBook;
  await writeAll(books);
  return updatedBook;
}

/**
 * Partially updates an existing book record (PATCH).
 * @param {string} id
 * @param {Object} partialData
 * @returns {Promise<Object|null>}
 */
async function update(id, partialData) {
  const books = await findAll();
  const index = books.findIndex((book) => book.id === id);
  if (index === -1) {
    return null;
  }

  const existing = books[index];
  const updatedBook = {
    ...existing,
    ...partialData,
    id: existing.id,
    createdAt: existing.createdAt,
    updatedAt: new Date().toISOString(),
  };

  books[index] = updatedBook;
  await writeAll(books);
  return updatedBook;
}

/**
 * Removes a book by ID (DELETE).
 * @param {string} id
 * @returns {Promise<boolean>}
 */
async function remove(id) {
  const books = await findAll();
  const index = books.findIndex((book) => book.id === id);
  if (index === -1) {
    return false;
  }

  books.splice(index, 1);
  await writeAll(books);
  return true;
}

/**
 * Validates book fields for POST, PUT, and PATCH.
 * @param {Object} payload
 * @param {Object} options
 * @param {boolean} options.isPatch
 * @returns {{ isValid: boolean, errors: string[], data: Object }}
 */
function validateBook(payload, { isPatch = false } = {}) {
  const errors = [];
  const cleanData = {};
  const currentYear = new Date().getFullYear();

  if (payload === null || typeof payload !== 'object' || Array.isArray(payload)) {
    return {
      isValid: false,
      errors: ['Request body must be a JSON object'],
      data: cleanData,
    };
  }

  // title: string (non-empty)
  if (!isPatch || Object.prototype.hasOwnProperty.call(payload, 'title')) {
    if (payload.title === undefined) {
      errors.push('title is required');
    } else if (typeof payload.title !== 'string' || payload.title.trim() === '') {
      errors.push('title must be a non-empty string');
    } else {
      cleanData.title = payload.title.trim();
    }
  }

  // author: string (non-empty)
  if (!isPatch || Object.prototype.hasOwnProperty.call(payload, 'author')) {
    if (payload.author === undefined) {
      errors.push('author is required');
    } else if (typeof payload.author !== 'string' || payload.author.trim() === '') {
      errors.push('author must be a non-empty string');
    } else {
      cleanData.author = payload.author.trim();
    }
  }

  // year: integer, 1450 to current year
  if (!isPatch || Object.prototype.hasOwnProperty.call(payload, 'year')) {
    if (payload.year === undefined) {
      errors.push('year is required');
    } else if (
      typeof payload.year !== 'number' ||
      !Number.isInteger(payload.year) ||
      payload.year < 1450 ||
      payload.year > currentYear
    ) {
      errors.push(`year must be an integer between 1450 and ${currentYear}`);
    } else {
      cleanData.year = payload.year;
    }
  }

  // isRead: boolean
  if (!isPatch || Object.prototype.hasOwnProperty.call(payload, 'isRead')) {
    if (payload.isRead === undefined) {
      errors.push('isRead is required');
    } else if (typeof payload.isRead !== 'boolean') {
      errors.push('isRead must be a boolean');
    } else {
      cleanData.isRead = payload.isRead;
    }
  }

  // For PATCH: check that at least one allowed field was sent
  if (isPatch && Object.keys(cleanData).length === 0 && errors.length === 0) {
    errors.push('At least one valid field (title, author, year, isRead) must be provided for update');
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: cleanData,
  };
}

module.exports = {
  findAll,
  findByAuthor,
  findById,
  create,
  replace,
  update,
  remove,
  validateBook,
  ALLOWED_FIELDS,
};
