import { Router } from 'express';
import bcrypt from 'bcryptjs';
import db from '../db.js';
import { basicAuth } from '../middleware/auth.js';

const router = Router();

router.post('/register', async (req, res) => {
  const username = (req.body.username || '').trim();
  const password = req.body.password || '';

  if (username.length < 3) {
    return res.status(400).json({ error: 'Benutzername muss mindestens 3 Zeichen lang sein' });
  }
  if (username.includes(':')) {
    return res.status(400).json({ error: 'Benutzername darf keinen Doppelpunkt enthalten' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'Passwort muss mindestens 6 Zeichen lang sein' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
  if (existing) {
    return res.status(409).json({ error: 'Benutzername ist bereits vergeben' });
  }

  const hash = await bcrypt.hash(password, 10);
  const result = db
    .prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)')
    .run(username, hash);

  res.status(201).json({ id: result.lastInsertRowid, username });
});

// Wird vom Frontend beim Login aufgerufen, um die Zugangsdaten zu prüfen
router.get('/me', basicAuth, (req, res) => {
  res.json(req.user);
});

export default router;