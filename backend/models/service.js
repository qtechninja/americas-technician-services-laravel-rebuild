function getAll(db, { activeOnly = false } = {}) {
  const where = activeOnly ? 'WHERE s.is_active = 1' : '';
  return db.prepare(`
    SELECT s.*, sc.name AS category_name, sc.slug AS category_slug
    FROM services s
    JOIN service_categories sc ON sc.id = s.category_id
    ${where}
    ORDER BY sc.name ASC, s.sort_order ASC, s.title ASC
  `).all();
}

function getById(db, id) {
  return db.prepare(`
    SELECT s.*, sc.name AS category_name, sc.slug AS category_slug
    FROM services s
    JOIN service_categories sc ON sc.id = s.category_id
    WHERE s.id = ?
  `).get(id);
}

function getBySlug(db, slug) {
  return db.prepare(`
    SELECT s.*, sc.name AS category_name, sc.slug AS category_slug
    FROM services s
    JOIN service_categories sc ON sc.id = s.category_id
    WHERE s.slug = ?
  `).get(slug);
}

function getByCategory(db, categorySlug) {
  return db.prepare(`
    SELECT s.*, sc.name AS category_name, sc.slug AS category_slug
    FROM services s
    JOIN service_categories sc ON sc.id = s.category_id
    WHERE sc.slug = ? AND s.is_active = 1
    ORDER BY s.sort_order ASC, s.title ASC
  `).all(categorySlug);
}

function create(db, { category_id, title, slug, description, icon, is_active, sort_order }) {
  const stmt = db.prepare(`
    INSERT INTO services (category_id, title, slug, description, icon, is_active, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(
    category_id, title, slug, description,
    icon || 'wrench',
    is_active === undefined ? 1 : (is_active ? 1 : 0),
    sort_order || 0
  );
  return getById(db, result.lastInsertRowid);
}

function update(db, id, { category_id, title, slug, description, icon, is_active, sort_order }) {
  db.prepare(`
    UPDATE services
    SET category_id = ?, title = ?, slug = ?, description = ?, icon = ?,
        is_active = ?, sort_order = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    category_id, title, slug, description,
    icon || 'wrench',
    is_active ? 1 : 0,
    sort_order || 0,
    id
  );
  return getById(db, id);
}

function remove(db, id) {
  return db.prepare('DELETE FROM services WHERE id = ?').run(id);
}

module.exports = { getAll, getById, getBySlug, getByCategory, create, update, remove };
