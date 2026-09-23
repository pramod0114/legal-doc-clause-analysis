import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getDb, saveDb } from '../db.ts';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'lexi_clause_super_secret_jwt_key_2026_mca_project';

// Register User
router.post('/register', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required.' });
    }

    const db = await getDb();
    const existing = db.exec(`SELECT * FROM users WHERE email = ?`, [email.toLowerCase().trim()]);

    if (existing.length > 0 && existing[0].values.length > 0) {
      return res.status(400).json({ error: 'An account with this email already exists.' });
    }

    const userId = 'usr-' + Date.now();
    const passwordHash = bcrypt.hashSync(password, 10);
    const now = new Date().toISOString();

    db.run(
      `INSERT INTO users (id, name, email, password_hash, role, status, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [userId, name, email.toLowerCase().trim(), passwordHash, 'USER', 'ACTIVE', now, now]
    );
    saveDb();

    const token = jwt.sign({ userId, role: 'USER', email, name }, JWT_SECRET, { expiresIn: '7d' });

    return res.json({
      token,
      user: { id: userId, name, email: email.toLowerCase().trim(), role: 'USER', status: 'ACTIVE' }
    });
  } catch (err: any) {
    console.error('Register error:', err);
    return res.status(500).json({ error: err.message || 'Internal server error.' });
  }
});

// Login User
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const db = await getDb();
    const result = db.exec(`SELECT * FROM users WHERE email = ?`, [email.toLowerCase().trim()]);

    if (result.length === 0 || result[0].values.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const row = result[0].values[0];
    const columns = result[0].columns;

    const userObj: any = {};
    columns.forEach((col, idx) => {
      userObj[col] = row[idx];
    });

    if (userObj.status !== 'ACTIVE') {
      return res.status(403).json({ error: 'Your account has been disabled by administrator.' });
    }

    const isMatch = bcrypt.compareSync(password, userObj.password_hash);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = jwt.sign(
      { userId: userObj.id, role: userObj.role, email: userObj.email, name: userObj.name },
      JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.json({
      token,
      user: {
        id: userObj.id,
        name: userObj.name,
        email: userObj.email,
        role: userObj.role,
        status: userObj.status
      }
    });
  } catch (err: any) {
    console.error('Login error:', err);
    return res.status(500).json({ error: err.message || 'Internal server error.' });
  }
});

// Get current user profile
router.get('/me', async (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded: any = jwt.verify(token, JWT_SECRET);
    const db = await getDb();
    const result = db.exec(`SELECT id, name, email, role, status, created_at FROM users WHERE id = ?`, [decoded.userId]);

    if (result.length === 0 || result[0].values.length === 0) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const row = result[0].values[0];
    const columns = result[0].columns;
    const user: any = {};
    columns.forEach((col, idx) => {
      user[col] = row[idx];
    });

    return res.json({ user });
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired token.' });
  }
});

export default router;
