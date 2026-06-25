const express = require('express');
const router = express.Router();
const userModel = require('../models/user');
const { requireAuth } = require('../middleware/auth');

router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }
    const user = userModel.getByEmail(req.app.locals.db, email);
    if (!user || !userModel.verifyPassword(user, password)) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    const token = userModel.createToken(req.app.locals.db, user.id);
    res.json({
      data: {
        token,
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Login failed' });
  }
});

router.post('/logout', requireAuth, (req, res) => {
  try {
    const token = req.headers['authorization'].slice(7);
    userModel.deleteToken(req.app.locals.db, token);
    res.json({ data: { message: 'Logged out successfully' } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Logout failed' });
  }
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ data: req.user });
});

module.exports = router;
