const express = require('express');
const router = express.Router();
const auditLog = require('../models/auditLog');
const { requireAuth } = require('../middleware/auth');

router.get('/', requireAuth, (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const logs = auditLog.getAll(req.app.locals.db, limit);
    res.json({ data: logs });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch audit logs' });
  }
});

module.exports = router;
