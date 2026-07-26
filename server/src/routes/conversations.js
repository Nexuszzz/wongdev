import { Router } from "express";
import { db, uuid } from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { notify } from "../notify.js";

const r = Router();

function pihakPercakapan(convId, userId) {
  return db
    .prepare("SELECT * FROM conversations WHERE id = ? AND (employer_id = ? OR worker_id = ?)")
    .get(convId, userId, userId);
}

r.get("/", requireAuth, (req, res) => {
  const rows = db
    .prepare(
      `SELECT c.*, e.full_name AS employer_name, w.full_name AS worker_name, j.title AS job_title,
        (SELECT content FROM messages m WHERE m.conversation_id = c.id ORDER BY m.created_at DESC LIMIT 1) AS last_message,
        (SELECT created_at FROM messages m WHERE m.conversation_id = c.id ORDER BY m.created_at DESC LIMIT 1) AS last_message_at
       FROM conversations c
       JOIN profiles e ON e.id = c.employer_id
       JOIN profiles w ON w.id = c.worker_id
       LEFT JOIN jobs j ON j.id = c.job_id
       WHERE c.employer_id = ? OR c.worker_id = ?
       ORDER BY datetime(COALESCE(
         (SELECT created_at FROM messages m WHERE m.conversation_id = c.id ORDER BY m.created_at DESC LIMIT 1),
         '1970-01-01'
       )) DESC`
    )
    .all(req.userId, req.userId);
  res.json(rows);
});

// Find-or-create — pemanggil harus salah satu pihak
r.post("/", requireAuth, (req, res) => {
  const { employer_id, worker_id, job_id } = req.body ?? {};
  if (!employer_id || !worker_id) {
    return res.status(400).json({ error: "employer_id dan worker_id wajib diisi." });
  }
  if (req.userId !== employer_id && req.userId !== worker_id) {
    return res.status(403).json({ error: "Anda harus menjadi salah satu pihak percakapan." });
  }
  const existing = db
    .prepare("SELECT id FROM conversations WHERE employer_id = ? AND worker_id = ?")
    .get(employer_id, worker_id);
  if (existing) return res.json({ id: existing.id });
  const id = uuid();
  try {
    db.prepare(
      "INSERT INTO conversations (id, employer_id, worker_id, job_id) VALUES (?, ?, ?, ?)"
    ).run(id, employer_id, worker_id, job_id || null);
  } catch (e) {
    console.error("buat percakapan gagal:", e);
    return res.status(500).json({ error: "Gagal membuat percakapan." });
  }
  res.status(201).json({ id });
});

r.get("/:id/messages", requireAuth, (req, res) => {
  if (!pihakPercakapan(req.params.id, req.userId)) {
    return res.status(403).json({ error: "Bukan percakapan Anda." });
  }
  res.json(
    db
      .prepare("SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC")
      .all(req.params.id)
  );
});

r.post("/:id/messages", requireAuth, (req, res) => {
  const conv = pihakPercakapan(req.params.id, req.userId);
  if (!conv) {
    return res.status(403).json({ error: "Bukan percakapan Anda." });
  }
  const content = String(req.body?.content ?? "").trim();
  if (!content) return res.status(400).json({ error: "Tulis isi pesan terlebih dulu." });
  const id = uuid();
  db.prepare(
    "INSERT INTO messages (id, conversation_id, sender_id, content) VALUES (?, ?, ?, ?)"
  ).run(id, req.params.id, req.userId, content);

  const recipient = req.userId === conv.employer_id ? conv.worker_id : conv.employer_id;
  const sender = db.prepare("SELECT full_name FROM profiles WHERE id = ?").get(req.userId);
  notify(recipient, {
    type: "message",
    title: "Pesan baru",
    body: `${sender?.full_name ?? "Seseorang"}: ${content.slice(0, 80)}`,
    link: `/pesan/${conv.id}`,
  });

  res.status(201).json({
    id,
    content,
    sender_id: req.userId,
    created_at: new Date().toISOString(),
  });
});

export default r;
