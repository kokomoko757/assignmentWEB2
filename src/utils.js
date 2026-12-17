const CONTENT_TYPE_JSON = 'application/json; charset=utf-8';

function sendJson(res, statusCode, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': CONTENT_TYPE_JSON,
    ...extraHeaders,
  });
  res.end(body);
}

function sendError(res, statusCode, message, details = null, extraHeaders = {}) {
  const errorObj = {
    status: statusCode,
    message,
  };
  if (Array.isArray(details) && details.length > 0) {
    errorObj.details = details;
  }
  sendJson(res, statusCode, { error: errorObj }, extraHeaders);
}

function sendNoContent(res) {
  res.writeHead(204);
  res.end();
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';

    req.on('data', (chunk) => {
      raw += chunk.toString('utf8');
    });

    req.on('end', () => {
      if (!raw || raw.trim() === '') {
        const err = new Error('Request body must be a valid JSON object');
        err.statusCode = 400;
        return reject(err);
      }

      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch {
        const err = new Error('Invalid JSON format');
        err.statusCode = 400;
        return reject(err);
      }

      if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
        const err = new Error('Request body must be a JSON object');
        err.statusCode = 400;
        return reject(err);
      }

      resolve(parsed);
    });

    req.on('error', (err) => {
      reject(err);
    });
  });
}

module.exports = {
  sendJson,
  sendError,
  sendNoContent,
  parseBody,
};
