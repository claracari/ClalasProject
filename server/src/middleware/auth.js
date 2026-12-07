import bcrypt from 'bcryptjs';
import db from '../db.js';

// Prüft den Authorization-Header (Basic Auth) bei jeder Anfrage
export async function basicAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, encoded] = header.split(' ');

  if (scheme !== 'Basic' || !encoded) {
    res.set('WWW-Authenticate', 'Basic realm="Rezeptbuch"');
    return res.status(401).json({ error: 'Nicht angemeldet' });
  }

  const decoded = Buffer.from(encoded, 'base64').toString('utf8');
  const separator = decoded.indexOf(':');
  const username = decoded.slice(0, separator);
  const password = decoded.slice(separator + 1);

  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    res.set('WWW-Authenticate', 'Basic realm="Rezeptbuch"');
    return res.status(401).json({ error: 'Benutzername oder Passwort falsch' });
  }

  req.user = { id: user.id, username: user.username };
  next();
}