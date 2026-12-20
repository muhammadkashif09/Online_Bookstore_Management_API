# Kash & Papers — Online Bookstore

A small, full stack bookstore project for CS 224 Assignment 02. It combines an Express and MongoDB REST API with a responsive, custom-designed bookstore storefront. The catalogue API reads and writes MongoDB when it is configured; the storefront shows a small sample catalogue while the database is unavailable.

## Run locally

1. Install Node.js 20 or newer and MongoDB locally, or create a MongoDB Atlas cluster.
2. In this folder, run `npm install`.
3. Copy `.env.example` to `.env` and set `MONGODB_URI` to your local connection string or private Atlas connection string. Keep `.env` private; `.gitignore` excludes it from Git.
4. Run `npm run dev` (with nodemon) or `npm start`.
5. Open `http://localhost:3000`. Check `http://localhost:3000/api/health` for database status.

`MONGODB_URI` is intentionally blank in the submitted example. The server still starts without a URI so the storefront works, but book API requests return `503` until MongoDB connects. Do not commit real credentials or put database passwords into the browser.

## API

All request bodies and responses use JSON. `title`, `author`, and `price` are required for both create and update. Book fields also include `genre`, `publishedDate`, `inStock` (defaults to `true`), plus storefront-friendly `description`, `coverColor`, and `featured`.

| Method | Route | Result |
| --- | --- | --- |
| GET | `/api/books` | List books, newest first; `?author=xyz&genre=Fiction` filters |
| GET | `/api/books?page=1&limit=12` | Paginated list (limit capped at 50) |
| GET | `/api/books/:id` | One book by MongoDB ID |
| POST | `/api/books` | Create a book (201) |
| PUT | `/api/books/:id` | Replace editable book fields (all required fields included) |
| DELETE | `/api/books/:id` | Delete a book |
| GET | `/api/health` | Service and database status |

Search filters are case-insensitive. `search` searches title, author, and genre: `/api/books?search=quiet&author=Haemin&limit=5`. A missing book returns `404`, bad IDs and validation errors return `400`, and unknown API paths return JSON `404`. Requests are logged with an ISO date/time, HTTP method and URL.

### Example create request

```http
POST /api/books
Content-Type: application/json
```

```json
{
  "title": "The Midnight Library",
  "author": "Matt Haig",
  "genre": "Fiction",
  "price": 2850,
  "publishedDate": "2020-08-13",
  "inStock": true,
  "description": "A library between life and death.",
  "featured": true
}
```

Example list response:

```json
{
  "success": true,
  "count": 1,
  "total": 1,
  "page": 1,
  "pages": 1,
  "data": [{ "_id": "…", "title": "The Midnight Library", "author": "Matt Haig", "genre": "Fiction", "price": 2850, "inStock": true }]
}
```

## Try the API with curl

```sh
curl http://localhost:3000/api/books
curl "http://localhost:3000/api/books?author=Matt&genre=Fiction&page=1&limit=5"
curl http://localhost:3000/api/books/BOOK_ID
curl -X POST http://localhost:3000/api/books -H "Content-Type: application/json" -d '{"title":"The Midnight Library","author":"Matt Haig","price":2850,"genre":"Fiction"}'
curl -X PUT http://localhost:3000/api/books/BOOK_ID -H "Content-Type: application/json" -d '{"title":"The Midnight Library","author":"Matt Haig","price":2950,"genre":"Fiction","inStock":true}'
curl -X DELETE http://localhost:3000/api/books/BOOK_ID
```

## Submission and deployment

Submit `package.json`, `server.js`, `models/Book.js`, `routes/books.js`, the `public/` files, this documentation, and a private `.env` configured for your deployment. `.env.example` is the safe template to commit; do not publish database credentials. On Vercel, import this project with the root directory set to the folder containing `package.json`, select the Express framework preset, and add `MONGODB_URI` under Project Settings → Environment Variables for the environments you deploy. Redeploy after changing environment variables. Allow the deployment's outbound connections in Atlas Network Access (or use an appropriate IP access policy), and copy the resulting HTTPS URL as the live API/site URL. The Express app is exported for Vercel and establishes a cached MongoDB connection when API requests arrive. No cloud account or deployment target was supplied, so no hosted URL is included.

Suggested Postman walkthrough: call `/api/health`, POST a book, GET all books, GET with `?author=...&genre=...`, GET the created ID, PUT it, DELETE it, then try a nonexistent ID and a missing API route. Save and export those requests as a Postman collection for the course submission.

## Project files

```text
server.js
models/Book.js
routes/books.js
public/index.html
public/styles.css
public/app.js
.env.example
package.json
```
