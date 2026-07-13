import { Router } from "express";
import { db, uuid } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const r = Router();

// Ambil kesepakatan + verifikasi bahwa user adalah salah satu pihak
function ambilUntukPihak(agreementId, userId) {
  return db.prepare(
    `SELECT g.*, a.id AS application_id_check, a.worker_id, j.id AS job_id, j.title AS job_title,
            j.employer_id, w.full_name AS worker_name, e.full_name AS employer_name
     FROM agreements g
     JOIN applications a ON a.id = g.application_id
     JOIN jobs j ON j.id = a.job_id
     JOIN profiles w ON w.id = a.worker_id
     JOIN profiles e ON e.id = j.employer_id
     WHERE g.id = ? AND (a.worker_id = ? OR j.employer_id = ?)`
  ).get(agreementId, userId, userId);
}

r.get("/:id", requireAuth, (req, res) => {
  const g = ambilUntukPihak(req.params.id, req.userId);
  if (!g) return res.status(404).json({ error: "Kesepakatan tidak ditemukan atau Anda bukan pihak terkait." });
  res.json(g);
});

r.post("/:id/complete", requireAuth, (req, res) => {
  const g = ambilUntukPihak(req.params.id, req.userId);
  if (!g) return res.status(404).json({ error: "Kesepakatan tidak ditemukan atau Anda bukan pihak terkait." });
  const tx = db.transaction(() => {
    db.prepare("UPDATE agreements SET status = 'completed' WHERE id = ?").run(g.id);
    db.prepare("UPDATE applications SET status = 'completed' WHERE id = ?").run(g.application_id);
  });
  tx();
  res.json({ ok: true });
});

// Penilaian: hanya pihak terkait, hanya setelah selesai, sekali per penilai
r.post("/:id/ratings", requireAuth, (req, res) => {
  const g = ambilUntukPihak(req.params.id, req.userId);
  if (!g) return res.status(404).json({ error: "Kesepakatan tidak ditemukan atau Anda bukan pihak terkait." });
  if (g.status !== "completed") {
    return res.status(422).json({ error: "Penilaian hanya bisa setelah kesepakatan selesai." });
  }
  const score = parseInt(req.body?.score, 10);
  if (!(score >= 1 && score <= 5)) return res.status(400).json({ error: "Pilih nilai 1 sampai 5." });
  const rateeId = req.userId === g.worker_id ? g.employer_id : g.worker_id;
  try {
    db.prepare(
      "INSERT INTO ratings (id, agreement_id, rater_id, ratee_id, score, comment) VALUES (?, ?, ?, ?, ?, ?)"
    ).run(uuid(), g.id, req.userId, rateeId, score, String(req.body?.comment ?? "").trim() || null);
    res.status(201).json({ ok: true });
  } catch {
    res.status(409).json({ error: "Anda sudah menilai kesepakatan ini." });
  }
});

export default r;
