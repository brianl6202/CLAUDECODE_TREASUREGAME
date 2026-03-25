import express from 'express';
import bcrypt from 'bcrypt';
import cors from 'cors';
import { randomUUID } from 'node:crypto';
import {
  createUser,
  findUserByUsername,
  createSession,
  deleteSession,
  getUserByToken,
  saveScore,
  getScores,
} from './db.js';

const app = express();
const PORT = 3001;

app.use(cors({ origin: 'http://localhost:3000' }));
app.use(express.json());

// Middleware to extract authenticated user
function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const token = authHeader.slice(7);
  const user = getUserByToken(token);
  if (!user) {
    return res.status(401).json({ error: 'Invalid or expired session' });
  }
  req.user = user;
  req.token = token;
  next();
}

// POST /api/signup
app.post('/api/signup', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: '使用者名稱與密碼為必填欄位' });
  }
  if (username.length < 3) {
    return res.status(400).json({ error: '使用者名稱至少需要 3 個字元' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: '密碼至少需要 6 個字元' });
  }

  const existing = findUserByUsername(username);
  if (existing) {
    return res.status(409).json({ error: '此使用者名稱已被使用' });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10);
    const result = createUser(username, passwordHash);
    const token = randomUUID();
    createSession(token, result.lastInsertRowid);
    return res.status(201).json({ token, user: { id: result.lastInsertRowid, username } });
  } catch (err) {
    console.error('Signup error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/signin
app.post('/api/signin', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: '使用者名稱與密碼為必填欄位' });
  }

  const user = findUserByUsername(username);
  if (!user) {
    return res.status(401).json({ error: '使用者名稱或密碼錯誤' });
  }

  try {
    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(401).json({ error: '使用者名稱或密碼錯誤' });
    }
    const token = randomUUID();
    createSession(token, user.id);
    return res.json({ token, user: { id: user.id, username: user.username } });
  } catch (err) {
    console.error('Signin error:', err);
    return res.status(500).json({ error: 'Server error' });
  }
});

// POST /api/signout
app.post('/api/signout', requireAuth, (req, res) => {
  deleteSession(req.token);
  return res.json({ message: 'Signed out' });
});

// POST /api/scores
app.post('/api/scores', requireAuth, (req, res) => {
  const { score, treasureFound } = req.body;
  if (score === undefined || treasureFound === undefined) {
    return res.status(400).json({ error: 'score and treasureFound are required' });
  }
  saveScore(req.user.id, score, treasureFound);
  return res.status(201).json({ message: 'Score saved' });
});

// GET /api/scores
app.get('/api/scores', requireAuth, (req, res) => {
  const scores = getScores(req.user.id);
  return res.json(scores);
});

app.listen(PORT, () => {
  console.log(`API server running at http://localhost:${PORT}`);
});
