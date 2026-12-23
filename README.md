# Assignment 2 — Web Application Architecture with Express

## Student Information
- **Full Name:** Тажмаганбетов Ерайдын
- **Group:** SE-2533
- **Student ID:** 254501 (last digit: `1`)
- **Variant:** 1 — **Books** (`/api/books`)

---

## Installation and Running

Requirements: Node.js v22 or newer, npm.

```bash
# Install dependencies (Express 5)
npm install

# Run in production mode
npm start

# Run in development mode (with auto-reload using Node 22 built-in watch)
npm run dev
```

By default, the server listens on port `3000` (host `0.0.0.0`). You can override the port using the `PORT` environment variable:

```bash
PORT=8080 npm start
```

---

## API Endpoints

| Method | Path | Middleware | Success Status | Errors | Example (`curl`) |
| --- | --- | --- | --- | --- | --- |
| `GET` | `/` | — | `200 OK` | `405` | `curl http://localhost:3000/` |
| `GET` | `/api/books` | — | `200 OK` | `405` | `curl http://localhost:3000/api/books` |
| `GET` | `/api/books?author=<name>` | — | `200 OK` | `405` | `curl "http://localhost:3000/api/books?author=Robert%20C.%20Martin"` |
| `GET` | `/api/books/:id` | — | `200 OK` | `404, 405` | `curl http://localhost:3000/api/books/b1a7c9e2-4f8d-41a3-9c2b-111111111101` |
| `POST` | `/api/books` | `validate` | `201 Created` + `Location` | `400, 405` | `curl -X POST http://localhost:3000/api/books -H "Content-Type: application/json" -d '{"title":"Dune","author":"Frank Herbert","year":1965,"isRead":true}'` |
| `PUT` | `/api/books/:id` | `validate` (all fields) | `200 OK` | `400, 404, 405` | `curl -X PUT http://localhost:3000/api/books/b1a7c9e2-4f8d-41a3-9c2b-111111111101 -H "Content-Type: application/json" -d '{"title":"Clean Code","author":"Robert C. Martin","year":2008,"isRead":true}'` |
| `PATCH` | `/api/books/:id` | `validate` (partial fields) | `200 OK` | `400, 404, 405` | `curl -X PATCH http://localhost:3000/api/books/b1a7c9e2-4f8d-41a3-9c2b-111111111103 -H "Content-Type: application/json" -d '{"isRead":true}'` |
| `DELETE` | `/api/books/:id` | — | `204 No Content` | `404, 405` | `curl -i -X DELETE http://localhost:3000/api/books/b1a7c9e2-4f8d-41a3-9c2b-111111111105` |
| `*` | Any unsupported method | — | — | `405 Method Not Allowed` (`Allow` header) | `curl -i -X DELETE http://localhost:3000/api/books` |
| `*` | Any unknown route | `notFound` | — | `404 Not Found` | `curl http://localhost:3000/api/unknown` |

---

## Architecture & Request Lifecycle

When an incoming HTTP request reaches the server, it enters the global middleware pipeline in `src/app.js` which successively attaches a UUID request ID (`requestId.js`), records response metrics upon completion (`logger.js`), and parses JSON payloads (`express.json()`). The request is then matched by `src/routes/books.routes.js`, where reusable validation middleware (`validate.js`) executes before the controller, ensuring malformed payloads return `400 Bad Request` before database lookups occur. Next, `src/controllers/books.controller.js` extracts parameters/body and invokes model methods in `src/models/books.model.js` (which manages file persistence using asynchronous `fs/promises`). Finally, the controller sends the formatted JSON response, while unhandled routes fall through to `notFound.js` (404) and any thrown synchronous or asynchronous errors are caught by the centralized `errorHandler.js` (400 for bad JSON, 500 with request ID for server errors).

### Separation of Concerns (MVC + Middleware)
- **`src/routes/`**: Only maps paths and HTTP methods to middleware and controller handlers; contains zero business logic and does not touch data.
- **`src/middleware/`**: Handles cross-cutting concerns (request ID, logging, validation, 404 handling, centralized error handling) without knowledge of specific resource entities.
- **`src/controllers/`**: Handles HTTP request parsing (`req.params`, `req.query`, `req.body`), chooses HTTP status codes, and formats JSON responses; never interacts directly with files.
- **`src/models/`**: Manages data persistence via `fs/promises`, record CRUD operations, filtering, and schema validation rules; never touches `req` or `res`.

---

## What Express Replaced from Assignment 1

1. **Manual Stream Body Parsing (`parseBody`)**:
   - *Assignment 1:* Required manual chunk accumulation (`req.on('data')`, `req.on('end')`), string buffering, and manual `JSON.parse` wrapping.
   - *Assignment 2:* Replaced by `express.json()`, which handles stream buffering, UTF-8 decoding, JSON parsing, and throws structured parsing errors automatically.

2. **Manual URL & Regex Routing**:
   - *Assignment 1:* Required `new URL(req.url, ...)` parsing, manual path matching, and regexes (`/^\/api\/books\/([^/]+)$/`) to extract ID parameters.
   - *Assignment 2:* Replaced by `express.Router()`, route parameters (`/api/books/:id` via `req.params.id`), and automatic query string parsing (`req.query.author`).

3. **Manual Response Writing & Header Setting**:
   - *Assignment 1:* Required explicit `res.writeHead(status, headers)` and `res.end(JSON.stringify(payload))` utility wrappers.
   - *Assignment 2:* Replaced by Express response helper methods (`res.status().json()`, `res.set()`, `res.location()`, `res.end()`).

4. **Manual Error Propagation & Async Handling**:
   - *Assignment 1:* Required wrapping the top-level router in a manual `try/catch` and writing defensive guards against double response submission.
   - *Assignment 2:* Express 5 natively forwards rejected promises from async controller handlers directly to the centralized 4-argument error-handling middleware (`app.use((err, req, res, next) => ...)`).

5. **Manual 405 Method Not Allowed Checking**:
   - *Assignment 1:* Handled with repetitive `if (method !== ...) return sendError(res, 405, ...)` blocks.
   - *Assignment 2:* Handled declaratively using `router.route(path).get(...).post(...).all(...)` with the `Allow` header.

---

## Project Structure

```
assignment2-tazhmaganbetov/
├── src/
│   ├── app.js                         # Express application setup, middleware & route registration
│   ├── server.js                      # Server entry point, listens on process.env.PORT || 3000
│   ├── routes/
│   │   └── books.routes.js            # Router for /api/books (CRUD + 405 handlers)
│   ├── controllers/
│   │   └── books.controller.js        # Controller layer (HTTP status codes & JSON formatting)
│   ├── models/
│   │   └── books.model.js             # Model layer (fs/promises data access & validation rules)
│   └── middleware/
│       ├── requestId.js               # Generates UUID req.id and sets X-Request-Id header
│       ├── logger.js                  # Structured request logger with timestamp, ID, and duration
│       ├── validate.js                # Reusable request body validation middleware (400 on error)
│       ├── notFound.js                # 404 handler for unknown routes
│       └── errorHandler.js            # 4-argument centralized error handler (400 JSON / 500 error)
├── data/
│   └── books.json                     # Persistent storage with 5 sample book records
├── postman/
│   └── assignment2.postman_collection.json # Postman v2.1 test collection (8 endpoints + 5 error cases)
├── .env.example                       # Environment template (PORT=3000, HOST=0.0.0.0)
├── .gitignore                         # node_modules and OS files
├── package.json                       # Express 5 dependency and npm scripts (start, dev, build, lint)
└── README.md                          # Assignment 2 documentation
```

---

## Postman Collection

The file `postman/assignment2.postman_collection.json` contains:
1. **8 Main Endpoint Requests:**
   - `GET /` (API info)
   - `GET /api/books` (all books)
   - `GET /api/books?author=...` (filtered by author)
   - `GET /api/books/:id` (book by ID)
   - `POST /api/books` (create book with 201 and Location header)
   - `PUT /api/books/:id` (replace book)
   - `PATCH /api/books/:id` (partially update book)
   - `DELETE /api/books/:id` (delete book with 204)
2. **5 Mandatory Error Test Cases:**
   - Error 1: Invalid JSON in Request Body (`400 Bad Request`)
   - Error 2: Validation Error (`400 Bad Request` with `details` array)
   - Error 3: Record Not Found (`404 Not Found`)
   - Error 4: Unsupported Method (`405 Method Not Allowed` with `Allow` header)
   - Error 5: Unknown Path (`404 Not Found`)

---

## AI Usage Statement

AI tools were utilized to assist in planning the Express 5 MVC architecture, verifying separation of concerns against the course rubric, refactoring the custom middleware pipeline, and generating the Postman v2.1 collection.
