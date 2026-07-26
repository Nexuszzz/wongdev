import { Router } from "express";
import { db, uuid } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const r = Router();

r.post("/", requireAuth, (req, res) => {
  const { reported_profile_id, agreement_id, reason } = req.body ?? {};
  const reasonText = String(reason ?? "").trim();
  if (!reported_profile_id || !reasonText) {
    return res.status(400).json({ error: "Isi alasan laporan dan profil yang dilaporkan." });
  }
  if (reported_profile_id === req.userId) {
    return res.status(400).json({ error: "Anda tidak bisa melaporkan diri sendiri." });
  }
  const target = db.prepare("SELECT id FROM profiles WHERE id = ?").get(reported_profile_id);
  if (!target) return res.status(404).json({ error: "Profil tidak ditemukan." });

  if (agreement_id) {
    const g = db
      .prepare(
        `SELECT g.id FROM agreements g
         JOIN applications a ON a.id = g.application_id
         JOIN jobs j ON j.id = a.job_id
         WHERE g.id = ? AND (a.worker_id = ? OR j.employer_id = ?)`
      )
      .get(agreement_id, req.userId, req.userId);
    if (!g) return res.status(403).json({ error: "Kesepakatan tidak terkait dengan Anda." });
  }

  const id = uuid();
  db.prepare(
    `INSERT INTO reports (id, reported_by, reported_profile_id, agreement_id, reason)
     VALUES (?, ?, ?, ?, ?)`
  ).run(id, req.userId, reported_profile_id, agreement_id || null, reasonText);
  res.status(201).json({ ok: true, id });
});

export default r;
