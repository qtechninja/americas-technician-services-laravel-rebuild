function getAll(db) {
  return db.prepare('SELECT * FROM service_categories ORDER BY name ASC').all();
}

function getById(db, id) {
  return db.prepare('SELECT * FROM service_categories WHERE id = ?').get(id);
}

function getBySlug(db, slug) {
  return db.prepare('SELECT * FROM service_categories WHERE slug = ?').get(slug);
}

function create(db, { name, slug }) {
  const stmt = db.prepare(
    'INSERT INTO service_categories (name, slug) VALUES (?, ?)'
  );
  const result = stmt.run(name, slug);
  return getById(db, result.lastInsertRowid);
}

function update(db, id, { name, slug }) {
  db.prepare(
    "UPDATE service_categories SET name = ?, slug = ?, updated_at = datetime('now') WHERE id = ?"
  ).run(name, slug, id);
  return getById(db, id);
}

function remove(db, id) {
  return db.prepare('DELETE FROM service_categories WHERE id = ?').run(id);
}

module.exports = { getAll, getById, getBySlug, create, update, remove };
