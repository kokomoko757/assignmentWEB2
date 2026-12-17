const {
  getApiInfo,
  listBooks,
  getBookById,
  createBook,
  replaceBook,
  updateBook,
  deleteBook,
} = require('./handlers');
const { sendError } = require('./utils');

async function router(req, res) {
  const host = req.headers.host || 'localhost:3000';
  const url = new URL(req.url, `http://${host}`);
  const method = req.method.toUpperCase();
  const pathname = url.pathname;

  // Route: /
  if (pathname === '/') {
    if (method === 'GET') {
      return await getApiInfo(req, res, url);
    }
    return sendError(res, 405, `Method ${method} not allowed on /`, null, {
      Allow: 'GET',
    });
  }

  // Route: /api/books
  if (pathname === '/api/books') {
    if (method === 'GET') {
      return await listBooks(req, res, url);
    }
    if (method === 'POST') {
      return await createBook(req, res, url);
    }
    return sendError(res, 405, `Method ${method} not allowed on /api/books`, null, {
      Allow: 'GET, POST',
    });
  }

  // Route: /api/books/:id
  const bookIdMatch = pathname.match(/^\/api\/books\/([^/]+)$/);
  if (bookIdMatch) {
    const id = decodeURIComponent(bookIdMatch[1]);
    if (method === 'GET') {
      return await getBookById(req, res, url, id);
    }
    if (method === 'PUT') {
      return await replaceBook(req, res, url, id);
    }
    if (method === 'PATCH') {
      return await updateBook(req, res, url, id);
    }
    if (method === 'DELETE') {
      return await deleteBook(req, res, url, id);
    }
    return sendError(res, 405, `Method ${method} not allowed on /api/books/:id`, null, {
      Allow: 'GET, PUT, PATCH, DELETE',
    });
  }

  // Unknown path
  return sendError(res, 404, `Route '${pathname}' not found`);
}

module.exports = { router };
