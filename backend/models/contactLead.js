function getAll(db) {
  return db.prepare(`
    SELECT cl.*, s.title AS service_title
    FROM contact_leads cl
    LEFT JOIN services s ON s.id = cl.service_id
    ORDER BY cl.created_at DESC
  `).all();
}

function getById(db, id) {
  return db.prepare(`
    SELECT cl.*, s.title AS service_title
    FROM contact_leads cl
    LEFT JOIN services s ON s.id = cl.service_id
    WHERE cl.id = ?
  `).get(id);
}

function create(db, { name, email, phone, message, service_id, ip_address }) {
  const stmt = db.prepare(`
    INSERT INTO contact_leads (name, email, phone, message, service_id, ip_address)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(name, email, phone || null, message, service_id || null, ip_address || null);
  return getById(db, result.lastInsertRowid);
}

function getStats(db) {
  const total = db.prepare('SELECT COUNT(*) as cnt FROM contact_leads').get().cnt;
  const thisWeek = db.prepare(
    "SELECT COUNT(*) as cnt FROM contact_leads WHERE created_at >= datetime('now', '-7 days')"
  ).get().cnt;
  const byService = db.prepare(`
    SELECT s.title, COUNT(cl.id) as count
    FROM contact_leads cl
    JOIN services s ON s.id = cl.service_id
    GROUP BY cl.service_id
    ORDER BY count DESC
    LIMIT 5
  `).all();
  return { total, thisWeek, byService };
}

module.exports = { getAll, getById, create, getStats };
