import { DatabaseSync } from 'node:sqlite';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const db = new DatabaseSync(join(__dirname, '..', 'game.db'));

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS scores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id),
    score INTEGER NOT NULL,
    treasure_found INTEGER NOT NULL,
    played_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

export function createUser(username, passwordHash) {
  const stmt = db.prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)');
  return stmt.run(username, passwordHash);
}

export function findUserByUsername(username) {
  const stmt = db.prepare('SELECT * FROM users WHERE username = ?');
  return stmt.get(username);
}

export function createSession(token, userId) {
  const stmt = db.prepare('INSERT INTO sessions (token, user_id) VALUES (?, ?)');
  return stmt.run(token, userId);
}

export function deleteSession(token) {
  const stmt = db.prepare('DELETE FROM sessions WHERE token = ?');
  return stmt.run(token);
}

export function getUserByToken(token) {
  const stmt = db.prepare(`
    SELECT u.id, u.username FROM users u
    INNER JOIN sessions s ON s.user_id = u.id
    WHERE s.token = ?
  `);
  return stmt.get(token);
}

export function saveScore(userId, score, treasureFound) {
  const stmt = db.prepare('INSERT INTO scores (user_id, score, treasure_found) VALUES (?, ?, ?)');
  return stmt.run(userId, score, treasureFound ? 1 : 0);
}

export function getScores(userId) {
  const stmt = db.prepare('SELECT id, score, treasure_found, played_at FROM scores WHERE user_id = ? ORDER BY played_at DESC');
  return stmt.all(userId);
}
