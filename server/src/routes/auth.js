import { Router } from 'express'; //to eb able to define authentication endpoints
import bcrypt from 'bcryptjs'; //hash passworts before storing
import db from '../db.js'; //database for reading and writing data
import { basicAuth } from '../middleware/auth.js'; //to verify credentials on protected routes

const router = Router(); //instance for authentication related routes

router.post('/register', async (req, res) => { //POSt /register -> create new user accounts
  const username = (req.body.username || '').trim(); //read username and remove trailing spaces
  const password = req.body.password || ''; //Read passworts but without trimming

  if (username.length < 3) { //Min username length 3
    return res.status(400).json({ error: 'Benutzername muss mindestens 3 Zeichen lang sein' });
  }
  if (username.includes(':')) { // no colons to prevent issues
    return res.status(400).json({ error: 'Benutzername darf keinen Doppelpunkt enthalten' });
  }
  if (password.length < 6) { // Min passwort length 6
    return res.status(400).json({ error: 'Passwort muss mindestens 6 Zeichen lang sein' });
  }

  const existing = db.prepare('SELECT id FROM users WHERE username = ?').get(username); //Check if this username already exists
  if (existing) {
    return res.status(409).json({ error: 'Benutzername ist bereits vergeben' }); // 409 = Conflict (dublicate resource)
  }

  const hash = await bcrypt.hash(password, 10); //hash the passwort
  const result = db
    .prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)') //insert Username and Passwort using ? (? for safety)
    .run(username, hash);

  res.status(201).json({ id: result.lastInsertRowid, username }); // return userid and unsername (201 -> created)
});

// Wird vom Frontend beim Login aufgerufen, um die Zugangsdaten zu prüfen
router.get('/me', basicAuth, (req, res) => {
  res.json(req.user);
});

export default router;