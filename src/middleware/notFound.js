/**
 * FR9: 404 Not Found handler for unknown paths.
 * Returns a standardized JSON error.
 */
function notFound(req, res) {
  res.status(404).json({
    error: {
      status: 404,
      message: `Route '${req.originalUrl}' not found`,
    },
  });
}

module.exports = { notFound };
