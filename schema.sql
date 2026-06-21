CREATE TABLE IF NOT EXISTS users (
  id         INTEGER  PRIMARY KEY AUTOINCREMENT,
  username   TEXT     NOT NULL UNIQUE CHECK(length(trim(username)) >= 3),
  email      TEXT     NOT NULL UNIQUE CHECK(email LIKE '%_@_%.__%'),
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
