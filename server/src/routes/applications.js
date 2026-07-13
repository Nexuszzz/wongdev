import { Router } from "express";
import { db, uuid } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const r = Router();

function kodeKesepakatan() {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return `JAG-${new Date().getFullYear()}-${s}`;
}

// Lamaran milik worker yang login
r.get("/mine", requireAuth, (req, res) => {
  res.json(
    db.prepare(
      `SELECT a.*, j.title AS job_title, j.category, j.wage_offered,
              e.full_name AS employer_name,
              g.id AS agreement_id, g.agreement_code, g.agreed_wage, g.status AS agreement_status, g.start_date
       FROM applications a
       JOIN jobs j ON j.id = a.job_id
       JOIN profiles e ON e.id = j.employer_id
       LEFT JOIN agreements g ON g.application_id = a.id
       WHERE a.worker_id = ? ORDER BY a.created_at DESC`
    ).all(req.userId)
  );
});

function lamaranMilikEmployer(appId, userId) {
  return db.prepare(
    `SELECT a.id, a.job_id FROM applications a JOIN jobs j ON j.id = a.job_id
     WHERE a.id = ? AND j.employer_id = ?`
  ).get(appId, userId);
}

// Terima → buat kesepakatan berkode (transaksi atomik)
r.post("/:id/accept", requireAuth, (req, res) => {
  const app = lamaranMilikEmployer(req.params.id, req.userId);
  if (!app) return res.status(403).json({ error: "Lamaran ini bukan untuk lowongan Anda." });
  const wage = parseInt(req.body?.agreed_wage, 10) || 0;
  if (wage <= 0) return res.status(400).json({ error: "Isi upah yang disepakati dalam angka." });
  if (db.prepare("SELECT 1 FROM agreements WHERE application_id = ?").get(app.id)) {
    return res.status(409).json({ error: "Kesepakatan untuk lamaran ini sudah ada." });
  }
  const agId = uuid();
  const tx = db.transaction(() => {
    db.prepare("UPDATE applications SET status = 'agreed' WHERE id = ?").run(app.id);
    db.prepare(
      "INSERT INTO agreements (id, application_id, agreement_code, agreed_wage, start_date) VALUES (?, ?, ?, ?, date('now'))"
    ).run(agId, app.id, kodeKesepakatan(), wage);
  });
  tx();
  res.status(201).json({ agreement_id: agId });
});

r.post("/:id/reject", requireAuth, (req, res) => {
  const app = lamaranMilikEmployer(req.params.id, req.userId);
  if (!app) return res.status(403).json({ error: "Lamaran ini bukan untuk lowongan Anda." });
  db.prepare("UPDATE applications SET status = 'rejected' WHERE id = ?").run(app.id);
  res.json({ ok: true });
});

export default r;
