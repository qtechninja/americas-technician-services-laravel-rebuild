const crypto = require('crypto');

function hashPassword(password, salt) {
  return crypto.scryptSync(password, salt, 64).toString('hex');
}

function generateSalt() {
  return crypto.randomBytes(16).toString('hex');
}

function generateToken() {
  return crypto.randomBytes(32).toString('hex');
}

function getById(db, id) {
  return db.prepare('SELECT id, name, email, role, created_at FROM users WHERE id = ?').get(id);
}

function getByEmail(db, email) {
  return db.prepare('SELECT * FROM users WHERE email = ?').get(email);
}

function verifyPassword(user, password) {
  const hash = hashPassword(password, user.password_salt);
  return hash === user.password_hash;
}

function createToken(db, userId) {
  const token = generateToken();
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
  db.prepare(
    'INSERT INTO auth_tokens (user_id, token, expires_at) VALUES (?, ?, ?)'
  ).run(userId, token, expiresAt);
  return token;
}

function getByToken(db, token) {
  const row = db.prepare(`
    SELECT u.id, u.name, u.email, u.role
    FROM auth_tokens t
    JOIN users u ON u.id = t.user_id
    WHERE t.token = ? AND t.expires_at > datetime('now')
  `).get(token);
  return row || null;
}

function deleteToken(db, token) {
  return db.prepare('DELETE FROM auth_tokens WHERE token = ?').run(token);
}

module.exports = { getById, getByEmail, verifyPassword, createToken, getByToken, deleteToken };
