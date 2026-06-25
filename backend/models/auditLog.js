function getAll(db, limit = 50) {
  return db.prepare(`
    SELECT al.*, u.name AS user_name, u.email AS user_email
    FROM audit_logs al
    LEFT JOIN users u ON u.id = al.user_id
    ORDER BY al.created_at DESC
    LIMIT ?
  `).all(limit);
}

function create(db, { user_id, action, model_type, model_id, payload }) {
  return db.prepare(`
    INSERT INTO audit_logs (user_id, action, model_type, model_id, payload)
    VALUES (?, ?, ?, ?, ?)
  `).run(
    user_id || null,
    action,
    model_type,
    model_id || null,
    payload ? JSON.stringify(payload) : null
  );
}

module.exports = { getAll, create };
