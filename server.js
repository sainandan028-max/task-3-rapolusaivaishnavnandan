'use strict';

const { DatabaseSync } = require('node:sqlite');
const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(__dirname));

const db = new DatabaseSync(path.join(__dirname, 'data.db'));

db.exec('PRAGMA journal_mode = WAL');
db.exec('PRAGMA foreign_keys = ON');

const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
db.exec(schema);

function ok(res, data, status) {
  res.status(status || 200).json(data);
}

function fail(res, message, status) {
  res.status(status || 400).json({ error: message });
}

app.post('/api/users', function (req, res) {
  const { username, email } = req.body;

  if (!username || !email) {
    return fail(res, 'username and email are required', 400);
  }

  try {
    const stmt = db.prepare('INSERT INTO users (username, email) VALUES (?, ?)');
    const result = stmt.run(username.trim(), email.trim());
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);
    ok(res, user, 201);
  } catch (err) {
    if (err.code === 'ERR_SQLITE_ERROR' && err.message.includes('UNIQUE')) {
      return fail(res, 'username or email already exists', 409);
    }
    if (err.code === 'ERR_SQLITE_ERROR' && err.message.includes('CHECK')) {
      return fail(res, 'username must be at least 3 characters; email must be valid', 422);
    }
    fail(res, 'database error', 500);
  }
});

app.get('/api/users', function (req, res) {
  const users = db.prepare('SELECT * FROM users ORDER BY created_at DESC').all();
  ok(res, users);
});

app.get('/api/users/:id', function (req, res) {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!user) return fail(res, 'user not found', 404);
  ok(res, user);
});

app.put('/api/users/:id', function (req, res) {
  const { username, email } = req.body;

  if (!username || !email) {
    return fail(res, 'username and email are required', 400);
  }

  const exists = db.prepare('SELECT id FROM users WHERE id = ?').get(req.params.id);
  if (!exists) return fail(res, 'user not found', 404);

  try {
    db.prepare('UPDATE users SET username = ?, email = ? WHERE id = ?')
      .run(username.trim(), email.trim(), req.params.id);
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
    ok(res, user);
  } catch (err) {
    if (err.code === 'ERR_SQLITE_ERROR' && err.message.includes('UNIQUE')) {
      return fail(res, 'username or email already exists', 409);
    }
    if (err.code === 'ERR_SQLITE_ERROR' && err.message.includes('CHECK')) {
      return fail(res, 'username must be at least 3 characters; email must be valid', 422);
    }
    fail(res, 'database error', 500);
  }
});

app.delete('/api/users/:id', function (req, res) {
  const exists = db.prepare('SELECT id FROM users WHERE id = ?').get(req.params.id);
  if (!exists) return fail(res, 'user not found', 404);

  db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id);
  ok(res, { message: 'deleted' });
});

app.use(function (req, res) {
  fail(res, 'not found', 404);
});

app.listen(PORT, function () {
  console.log('server running on http://localhost:' + PORT);
});
