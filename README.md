# Assignment 1 — Server-Side Programming Fundamentals with Node.js

## Student Information
- **Full Name:** Тажмаганбетов Ерайдын
- **Group:** SE-2533
- **Student ID:** 254501 (last digit: `1`)
- **Variant:** 1 — **Books** (`/api/books`)

## Installation and Running

Requirements: Node.js v22 or newer (no runtime dependencies).

```bash
npm install
npm start
```

For development (auto-restart on file changes using Node's built-in watch mode):

```bash
npm run dev
```

By default, the server listens on port `3000`. You can override it with the `PORT` environment variable:

```bash
PORT=8080 npm start
```
to check authors and books
```bash
http://localhost:3000/api/books
```
## API Endpoints

| Method | Path | Description | Example (`curl`) |
| --- | --- | --- | --- |
| `GET` | `/` | Returns student info, variant, and endpoints list | `curl http://localhost:3000/` |
| `GET` | `/api/books` | List all books (supports `?author=<name>` filter, case-insensitive exact match) | `curl "http://localhost:3000/api/books?author=Robert%20C.%20Martin"` |
| `GET` | `/api/books/:id` | Get a single book by ID | `curl http://localhost:3000/api/books/b1a7c9e2-4f8d-41a3-9c2b-111111111101` |
| `POST` | `/api/books` | Create a new book | `curl -X POST http://localhost:3000/api/books -H "Content-Type: application/json" -d '{"title":"Dune","author":"Frank Herbert","year":1965,"isRead":true}'` |
| `PUT` | `/api/books/:id` | Replace an existing book (all fields required) | `curl -X PUT http://localhost:3000/api/books/b1a7c9e2-4f8d-41a3-9c2b-111111111101 -H "Content-Type: application/json" -d '{"title":"Clean Code","author":"Robert C. Martin","year":2008,"isRead":true}'` |
| `PATCH` | `/api/books/:id` | Partially update a book (only sent fields validated) | `curl -X PATCH http://localhost:3000/api/books/b1a7c9e2-4f8d-41a3-9c2b-111111111103 -H "Content-Type: application/json" -d '{"isRead":true}'` |
| `DELETE` | `/api/books/:id` | Delete a book by ID (returns `204 No Content`) | `curl -X DELETE http://localhost:3000/api/books/b1a7c9e2-4f8d-41a3-9c2b-111111111105` |

## Project Structure

- `src/server.js` — HTTP server setup, request logging (`res.on('finish')`), and top-level error handling.
- `src/router.js` — URL parsing (`new URL`) and method/path routing (`404` and `405` with `Allow` header).
- `src/handlers.js` — Request handlers for all endpoints.
- `src/storage.js` — Asynchronous JSON file persistence using `fs/promises`.
- `src/validate.js` — Validation rules for Variant 1 (`title`, `author`, `year`, `isRead`).
- `src/utils.js` — JSON response helpers and stream-based body parser.
- `data/books.json` — Persistent data store with 5 sample records.
- `postman/assignment1.postman_collection.json` — Postman Collection v2.1.

## AI Usage Statement
AI tools were used to assist in generating the initial project boilerplate, modular code structure, sample data, Postman collection, and README documentation.
