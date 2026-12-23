const express = require('express');
const { requestId } = require('./middleware/requestId');
const { logger } = require('./middleware/logger');
const { notFound } = require('./middleware/notFound');
const { errorHandler } = require('./middleware/errorHandler');
const booksRoutes = require('./routes/books.routes');
const booksController = require('./controllers/books.controller');

const app = express();

// 1. Request ID middleware (assigns req.id, sets X-Request-Id header)
app.use(requestId);

// 2. Logger middleware (logs method, path, status, duration, short requestId)
app.use(logger);

// 3. Body parsing (parses JSON request bodies)
app.use(express.json());

// 4. API Info route: GET / (with 405 on unsupported methods)
app
  .route('/')
  .get(booksController.getApiInfo)
  .all((req, res) => {
    res.set('Allow', 'GET');
    res.status(405).json({
      error: {
        status: 405,
        message: `Method ${req.method} not allowed on /`,
      },
    });
  });

// Mount resource router at /api/books
app.use('/api/books', booksRoutes);

// 5. Not-found middleware for unknown routes (returns 404 JSON)
app.use(notFound);

// 6. Centralized error handler (registered last, handles 400 JSON parse errors and 500 server errors)
app.use(errorHandler);

module.exports = { app };
