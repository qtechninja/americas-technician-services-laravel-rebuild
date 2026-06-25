const express = require('express');
const router = express.Router();
const contactModel = require('../models/contactLead');
const { requireAuth } = require('../middleware/auth');

router.get('/', requireAuth, (req, res) => {
  try {
    const leads = contactModel.getAll(req.app.locals.db);
    res.json({ data: leads });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch leads' });
  }
});

router.get('/stats', requireAuth, (req, res) => {
  try {
    const stats = contactModel.getStats(req.app.locals.db);
    res.json({ data: stats });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch lead stats' });
  }
});

router.get('/:id', requireAuth, (req, res) => {
  try {
    const lead = contactModel.getById(req.app.locals.db, req.params.id);
    if (!lead) return res.status(404).json({ error: 'Lead not found' });
    res.json({ data: lead });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch lead' });
  }
});

module.exports = router;
