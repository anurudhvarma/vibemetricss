import crypto from 'node:crypto';
import { db, save } from './db.js';

export { hashPassword, verifyPassword } from './passwords.js';

const SESSION_DAYS = 30;
const digest = (token) => crypto.createHash('sha256').update(token).digest('hex');

export function createSession(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  db().sessions[digest(token)] = { userId, createdAt: Date.now() };
  save();
  return token;
}

export function destroySession(token) {
  if (!token) return;
  delete db().sessions[digest(token)];
  save();
}

export function userFromToken(token) {
  if (!token || typeof token !== 'string') return null;
  const key = digest(token);
  const session = db().sessions[key];
  if (!session) return null;
  if (Date.now() - session.createdAt > SESSION_DAYS * 86400000) {
    delete db().sessions[key];
    save();
    return null;
  }
  return db().users.find((u) => u.id === session.userId) || null;
}

export function publicUser(u) {
  if (!u) return { id: null, username: null, displayName: 'Deleted member', car: '', city: '' };
  const { id, username, displayName, car, city, bio, createdAt, role, sample } = u;
  return { id, username, displayName, car, city, bio, createdAt, role, sample: !!sample };
}

export function bearer(req) {
  const h = req.headers.authorization || '';
  return h.startsWith('Bearer ') ? h.slice(7) : null;
}

export function optionalAuth(req, _res, next) {
  req.user = userFromToken(bearer(req));
  next();
}

export function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Please log in first' });
  next();
}
