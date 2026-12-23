const crypto = require('crypto');

/**
 * FR7: Generates an ID with crypto.randomUUID(), stores it in req.id,
 * and sets the X-Request-Id response header.
 */
function requestId(req, res, next) {
  const id = crypto.randomUUID();
  req.id = id;
  res.setHeader('X-Request-Id', id);
  next();
}

module.exports = { requestId };
