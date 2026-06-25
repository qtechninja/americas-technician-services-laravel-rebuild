const express = require('express');
const router = express.Router();
const serviceModel = require('../models/service');
const categoryModel = require('../models/serviceCategory');
const auditLog = require('../models/auditLog');
const { requireAuth } = require('../middleware/auth');

function slugify(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

// Public: list all active services
router.get('/', (req, res) => {
  try {
    const activeOnly = req.query.active === 'true';
    const services = serviceModel.getAll(req.app.locals.db, { activeOnly });
    res.json({ data: services });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch services' });
  }
});

// Public: categories
router.get('/categories', (req, res) => {
  try {
    const categories = categoryModel.getAll(req.app.locals.db);
    res.json({ data: categories });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// Public: single service by slug
router.get('/slug/:slug', (req, res) => {
  try {
    const service = serviceModel.getBySlug(req.app.locals.db, req.params.slug);
    if (!service) return res.status(404).json({ error: 'Service not found' });
    res.json({ data: service });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch service' });
  }
});

// Public: single service by id
router.get('/:id', (req, res) => {
  try {
    const service = serviceModel.getById(req.app.locals.db, req.params.id);
    if (!service) return res.status(404).json({ error: 'Service not found' });
    res.json({ data: service });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch service' });
  }
});

// Protected: create service
router.post('/', requireAuth, (req, res) => {
  try {
    const { category_id, title, description, icon, is_active, sort_order } = req.body;
    if (!category_id || !title || !description) {
      return res.status(400).json({ error: 'category_id, title, and description are required' });
    }
    const slug = slugify(title);
    const service = serviceModel.create(req.app.locals.db, {
      category_id, title, slug, description, icon, is_active, sort_order,
    });
    auditLog.create(req.app.locals.db, {
      user_id: req.user.id,
      action: 'created',
      model_type: 'Service',
      model_id: service.id,
      payload: { title },
    });
    res.status(201).json({ data: service });
  } catch (err) {
    console.error(err);
    if (err.message && err.message.includes('UNIQUE')) {
      return res.status(400).json({ error: 'A service with that title already exists' });
    }
    res.status(500).json({ error: 'Failed to create service' });
  }
});

// Protected: update service
router.put('/:id', requireAuth, (req, res) => {
  try {
    const existing = serviceModel.getById(req.app.locals.db, req.params.id);
    if (!existing) return res.status(404).json({ error: 'Service not found' });

    const { category_id, title, description, icon, is_active, sort_order } = req.body;
    if (!category_id || !title || !description) {
      return res.status(400).json({ error: 'category_id, title, and description are required' });
    }
    const slug = slugify(title);
    const service = serviceModel.update(req.app.locals.db, req.params.id, {
      category_id, title, slug, description, icon, is_active, sort_order,
    });
    auditLog.create(req.app.locals.db, {
      user_id: req.user.id,
      action: 'updated',
      model_type: 'Service',
      model_id: service.id,
      payload: { title, is_active },
    });
    res.json({ data: service });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update service' });
  }
});

// Protected: delete service
router.delete('/:id', requireAuth, (req, res) => {
  try {
    const existing = serviceModel.getById(req.app.locals.db, req.params.id);
    if (!existing) return res.status(404).json({ error: 'Service not found' });

    serviceModel.remove(req.app.locals.db, req.params.id);
    auditLog.create(req.app.locals.db, {
      user_id: req.user.id,
      action: 'deleted',
      model_type: 'Service',
      model_id: parseInt(req.params.id),
      payload: { title: existing.title },
    });
    res.json({ data: { message: 'Service deleted' } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to delete service' });
  }
});

module.exports = router;
