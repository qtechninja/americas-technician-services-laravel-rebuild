const express = require('express');
const router = express.Router();
const contactModel = require('../models/contactLead');

const rateLimitMap = new Map();
const RATE_LIMIT_MS = 60 * 1000;
const RATE_LIMIT_MAX = 3;

function rateLimit(req, res, next) {
  const ip = req.ip || req.headers['x-forwarded-for'] || '0.0.0.0';
  const now = Date.now();
  const key = `contact:${ip}`;
  const record = rateLimitMap.get(key) || { count: 0, resetAt: now + RATE_LIMIT_MS };

  if (now > record.resetAt) {
    record.count = 0;
    record.resetAt = now + RATE_LIMIT_MS;
  }
  record.count++;
  rateLimitMap.set(key, record);

  if (record.count > RATE_LIMIT_MAX) {
    return res.status(429).json({ error: 'Too many requests. Please wait a minute and try again.' });
  }
  next();
}

router.post('/', rateLimit, (req, res) => {
  try {
    const { name, email, phone, message, service_id, website } = req.body;

    // Honeypot: bots fill the hidden "website" field
    if (website) {
      return res.json({ data: { message: 'Thank you for your message!' } });
    }

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Name is required' });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ error: 'A valid email address is required' });
    }
    if (!message || message.trim().length < 10) {
      return res.status(400).json({ error: 'Message must be at least 10 characters' });
    }

    const ip = req.ip || req.headers['x-forwarded-for'] || null;
    const lead = contactModel.create(req.app.locals.db, {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone ? phone.trim() : null,
      message: message.trim(),
      service_id: service_id || null,
      ip_address: ip,
    });

    res.status(201).json({ data: { message: 'Thank you for your message! We will be in touch within one business day.' } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to submit your message. Please try again.' });
  }
});

module.exports = router;
