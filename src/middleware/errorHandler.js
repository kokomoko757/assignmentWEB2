/**
 * FR10 & FR11: Centralized error-handling middleware.
 * Must have exactly 4 arguments (err, req, res, next).
 * Invalid JSON in request body returns 400.
 * Any other error returns 500 with a generic message and the request ID.
 * Stack trace is logged only on the server console.
 */
function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  // Check for body-parser JSON syntax error
  if (
    (err instanceof SyntaxError && err.status === 400 && 'body' in err) ||
    err.type === 'entity.parse.failed' ||
    (err.status === 400 && /JSON/i.test(err.message))
  ) {
    return res.status(400).json({
      error: {
        status: 400,
        message: 'Invalid JSON in request body',
      },
    });
  }

  // Server error: log full details/stack trace on server only
  console.error(
    `[${new Date().toISOString()}] [${req.id || 'no-id'}] Unhandled error:`,
    err.stack || err
  );

  // Return generic error with requestId without leaking stack trace
  res.status(500).json({
    error: {
      status: 500,
      message: 'Internal server error',
      requestId: req.id || null,
    },
  });
}

module.exports = { errorHandler };
