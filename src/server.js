const http = require('http');
const { router } = require('./router');
const { sendError } = require('./utils');

const PORT = Number(process.env.PORT) || 3000;

const server = http.createServer(async (req, res) => {
  const startTime = Date.now();
  const timestamp = new Date().toISOString();

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    const pathOnly = (req.url || '/').split('?')[0];
    console.log(`[${timestamp}] ${req.method} ${pathOnly} ${res.statusCode} ${duration}ms`);
  });

  try {
    await router(req, res);
  } catch (err) {
    console.error(`[${new Date().toISOString()}] Unhandled error:`, err.message);
    if (!res.headersSent) {
      sendError(res, 500, 'Internal server error');
    } else {
      res.end();
    }
  }
});

server.listen(PORT, () => {
  console.log(`Books API server is running on http://localhost:${PORT}`);
});
