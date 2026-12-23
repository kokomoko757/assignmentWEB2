/**
 * FR6: Logs every request in the Assignment 1 format plus the first 8 characters
 * of the request ID:
 * [2027-02-03T10:15:30.000Z] a1b2c3d4 POST /api/tasks 201 - 12ms
 */
function logger(req, res, next) {
  const startTime = Date.now();
  const timestamp = new Date().toISOString();

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const shortId = (req.id || '').substring(0, 8) || '00000000';
    const pathOnly = (req.originalUrl || req.url || '/').split('?')[0];
    console.log(`[${timestamp}] ${shortId} ${req.method} ${pathOnly} ${res.statusCode} - ${duration}ms`);
  });

  next();
}

module.exports = { logger };
