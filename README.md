# Project 3 — Database Integration & REST API

A Node.js backend that exposes a RESTful CRUD API over an SQLite database.

## Endpoints

| Method | Route            | Action                |
|--------|------------------|-----------------------|
| POST   | /api/users       | Create a user         |
| GET    | /api/users       | Get all users         |
| GET    | /api/users/:id   | Get one user          |
| PUT    | /api/users/:id   | Update a user         |
| DELETE | /api/users/:id   | Delete a user         |

## Database schema

```sql
CREATE TABLE IF NOT EXISTS users (
  id         INTEGER  PRIMARY KEY AUTOINCREMENT,
  username   TEXT     NOT NULL UNIQUE CHECK(length(trim(username)) >= 3),
  email      TEXT     NOT NULL UNIQUE CHECK(email LIKE '%_@_%.__%'),
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

Constraints enforced at the database level: `NOT NULL`, `UNIQUE`, and `CHECK` on both username length and email format.

## Security

Every SQL statement uses `better-sqlite3`'s prepared statement API (`db.prepare(...).run(params)` / `.get(params)` / `.all()`). No string concatenation in any query. This prevents SQL injection by design.

## How to run

```bash
npm install
npm start
```

Server starts on `http://localhost:3000`.

## Example requests

```bash
# Create
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"username": "harir", "email": "harir@example.com"}'

# Get all
curl http://localhost:3000/api/users

# Get one
curl http://localhost:3000/api/users/1

# Update
curl -X PUT http://localhost:3000/api/users/1 \
  -H "Content-Type: application/json" \
  -d '{"username": "harir_dev", "email": "harir@example.com"}'

# Delete
curl -X DELETE http://localhost:3000/api/users/1
```

## Folder structure

```
Project_3_Database/
├── server.js
├── schema.sql
├── package.json
├── data.db          (created on first run)
└── README.md
```
