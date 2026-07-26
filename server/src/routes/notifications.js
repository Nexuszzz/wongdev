import { Router } from "express";
import { db } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const r = Router();

r.get("/", requireAuth, (req, res) => {
  const limit = Math.min(parseInt(req.query.limit, 10) || 30, 100);
  const rows = db
    .prepare(
      `SELECT * FROM notifications
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT ?`
    )
    .all(req.userId, limit);
  const unread = db
    .prepare(
      `SELECT COUNT(*) AS n FROM notifications WHERE user_id = ? AND read_at IS NULL`
    )
    .get(req.userId);
  res.json({ items: rows, unread: unread?.n ?? 0 });
});

r.post("/read-all", requireAuth, (req, res) => {
  db.prepare(
    `UPDATE notifications SET read_at = datetime('now')
     WHERE user_id = ? AND read_at IS NULL`
  ).run(req.userId);
  res.json({ ok: true });
});

r.post("/:id/read", requireAuth, (req, res) => {
  db.prepare(
    `UPDATE notifications SET read_at = datetime('now')
     WHERE id = ? AND user_id = ?`
  ).run(req.params.id, req.userId);
  res.json({ ok: true });
});

export default r;
