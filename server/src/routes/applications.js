import { Router } from "express";
import { db, uuid } from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { notify } from "../notify.js";

const r = Router();

function kodeKesepakatan() {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return `JAG-${new Date().getFullYear()}-${s}`;
}

r.get("/mine", requireAuth, (req, res) => {
  res.json(
    db
      .prepare(
        `SELECT a.*, j.title AS job_title, j.category, j.wage_offered, j.location_text,
              e.full_name AS employer_name,
              g.id AS agreement_id, g.agreement_code, g.agreed_wage, g.status AS agreement_status, g.start_date
       FROM applications a
       JOIN jobs j ON j.id = a.job_id
       JOIN profiles e ON e.id = j.employer_id
       LEFT JOIN agreements g ON g.application_id = a.id
       WHERE a.worker_id = ?
       ORDER BY a.created_at DESC`
      )
      .all(req.userId)
  );
});

r.get("/incoming", requireAuth, (req, res) => {
  const me = db.prepare("SELECT role FROM profiles WHERE id = ?").get(req.userId);
  if (me?.role !== "employer") {
    return res.status(403).json({ error: "Hanya pemberi kerja yang bisa melihat pelamar masuk." });
  }
  res.json(
    db
      .prepare(
        `SELECT a.*, j.title AS job_title, j.category, j.wage_offered,
              p.full_name AS worker_name, p.verified_status AS worker_verified,
              g.id AS agreement_id, g.agreement_code, g.status AS agreement_status
       FROM applications a
       JOIN jobs j ON j.id = a.job_id
       JOIN profiles p ON p.id = a.worker_id
       LEFT JOIN agreements g ON g.application_id = a.id
       WHERE j.employer_id = ?
       ORDER BY a.created_at DESC`
      )
      .all(req.userId)
  );
});

function lamaranMilikEmployer(appId, userId) {
  return db
    .prepare(
      `SELECT a.id, a.job_id, a.status, a.worker_id, j.wage_offered, j.title AS job_title, j.employer_id
       FROM applications a
       JOIN jobs j ON j.id = a.job_id
       WHERE a.id = ? AND j.employer_id = ?`
    )
    .get(appId, userId);
}

r.post("/:id/accept", requireAuth, (req, res) => {
  const app = lamaranMilikEmployer(req.params.id, req.userId);
  if (!app) return res.status(403).json({ error: "Lamaran ini bukan untuk lowongan Anda." });
  if (app.status === "rejected") {
    return res.status(422).json({ error: "Lamaran ini sudah ditolak." });
  }
  if (app.status === "completed") {
    return res.status(422).json({ error: "Lamaran ini sudah selesai." });
  }
  const wage = parseInt(req.body?.agreed_wage, 10) || app.wage_offered || 0;
  if (wage <= 0) return res.status(400).json({ error: "Isi upah yang disepakati dalam angka." });
  const existing = db.prepare("SELECT id FROM agreements WHERE application_id = ?").get(app.id);
  if (existing) {
    return res.status(409).json({ error: "Kesepakatan untuk lamaran ini sudah ada.", agreement_id: existing.id });
  }
  const agId = uuid();
  let code = "";
  try {
    const tx = db.transaction(() => {
      code = kodeKesepakatan();
      db.prepare("UPDATE applications SET status = 'agreed' WHERE id = ?").run(app.id);
      db.prepare(
        "INSERT INTO agreements (id, application_id, agreement_code, agreed_wage, start_date) VALUES (?, ?, ?, ?, date('now'))"
      ).run(agId, app.id, code, wage);
    });
    tx();
  } catch (e) {
    console.error("accept gagal:", e);
    return res.status(500).json({ error: "Gagal membuat kesepakatan." });
  }
  notify(app.worker_id, {
    type: "application_accepted",
    title: "Lamaran diterima",
    body: `Kesepakatan ${code} untuk “${app.job_title}” sudah dibuat.`,
    link: `/kesepakatan/${agId}`,
  });
  res.status(201).json({ agreement_id: agId });
});

r.post("/:id/reject", requireAuth, (req, res) => {
  const app = lamaranMilikEmployer(req.params.id, req.userId);
  if (!app) return res.status(403).json({ error: "Lamaran ini bukan untuk lowongan Anda." });
  if (app.status === "agreed" || app.status === "completed") {
    return res.status(422).json({ error: "Lamaran yang sudah disepakati tidak bisa ditolak." });
  }
  db.prepare("UPDATE applications SET status = 'rejected' WHERE id = ?").run(app.id);
  notify(app.worker_id, {
    type: "application_rejected",
    title: "Lamaran ditolak",
    body: `Lamaran untuk “${app.job_title}” ditolak pemberi kerja.`,
    link: "/pekerja/lamaran",
  });
  res.json({ ok: true });
});

export default r;
