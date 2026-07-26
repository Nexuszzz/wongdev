import { Router } from "express";
import { db, uuid } from "../db.js";
import { requireAuth, optionalAuth } from "../middleware/auth.js";
import { cekUpah } from "../wage.js";
import { notify } from "../notify.js";

const r = Router();

// Lowongan milik employer yang login (harus sebelum /:id)
r.get("/mine", requireAuth, (req, res) => {
  const me = db.prepare("SELECT role FROM profiles WHERE id = ?").get(req.userId);
  if (me?.role !== "employer") {
    return res.status(403).json({ error: "Hanya pemberi kerja yang bisa melihat lowongan miliknya." });
  }
  const rows = db
    .prepare(
      `SELECT j.*,
        (SELECT COUNT(*) FROM applications a WHERE a.job_id = j.id) AS application_count
       FROM jobs j
       WHERE j.employer_id = ?
       ORDER BY j.created_at DESC`
    )
    .all(req.userId);
  res.json(rows);
});

// Publik: hanya lowongan published
r.get("/", (req, res) => {
  const { kategori, upah_min, q } = req.query;
  let sql = `SELECT j.*, p.full_name AS employer_name, p.verified_status AS employer_verified
             FROM jobs j
             JOIN profiles p ON p.id = j.employer_id
             WHERE j.status = 'published'`;
  const args = [];
  if (kategori) {
    sql += " AND j.category = ?";
    args.push(kategori);
  }
  const min = parseInt(upah_min, 10);
  if (!isNaN(min)) {
    sql += " AND j.wage_offered >= ?";
    args.push(min);
  }
  if (q && String(q).trim()) {
    sql += " AND (j.title LIKE ? OR j.description LIKE ? OR j.location_text LIKE ? OR p.full_name LIKE ?)";
    const like = `%${String(q).trim()}%`;
    args.push(like, like, like, like);
  }
  sql += " ORDER BY j.created_at DESC";
  res.json(db.prepare(sql).all(...args));
});

r.get("/:id", optionalAuth, (req, res) => {
  const job = db
    .prepare(
      `SELECT j.*, p.full_name AS employer_name, p.verified_status AS employer_verified
       FROM jobs j JOIN profiles p ON p.id = j.employer_id WHERE j.id = ?`
    )
    .get(req.params.id);
  if (!job) return res.status(404).json({ error: "Lowongan tidak ditemukan." });
  if (job.status !== "published" && job.employer_id !== req.userId) {
    return res.status(404).json({ error: "Lowongan tidak ditemukan." });
  }
  res.json(job);
});

r.post("/", requireAuth, (req, res) => {
  const me = db.prepare("SELECT role FROM profiles WHERE id = ?").get(req.userId);
  if (me?.role !== "employer") {
    return res.status(403).json({ error: "Hanya pemberi kerja yang bisa memasang lowongan." });
  }
  const { title, category, description, wage_offered, location_text } = req.body ?? {};
  const wage = parseInt(wage_offered, 10) || 0;
  if (!title || !String(title).trim() || !category || wage <= 0) {
    return res.status(400).json({ error: "Isi judul, kategori, dan upah harian dalam angka." });
  }
  const { standar, wajar } = cekUpah(category, wage);
  if (!wajar) {
    return res.status(422).json({
      error: `Upah Rp ${wage.toLocaleString("id-ID")} di bawah standar wajar Rp ${standar.toLocaleString("id-ID")}/hari. Naikkan upah agar lowongan terbit.`,
    });
  }
  const id = uuid();
  db.prepare(
    `INSERT INTO jobs (id, employer_id, title, category, description, wage_offered, location_text, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'published')`
  ).run(
    id,
    req.userId,
    String(title).trim(),
    category,
    description ? String(description).trim() : null,
    wage,
    location_text ? String(location_text).trim() : null
  );
  res.status(201).json({ id });
});

r.patch("/:id", requireAuth, (req, res) => {
  const job = db.prepare("SELECT employer_id, category FROM jobs WHERE id = ?").get(req.params.id);
  if (!job) return res.status(404).json({ error: "Lowongan tidak ditemukan." });
  if (job.employer_id !== req.userId) return res.status(403).json({ error: "Bukan lowongan milik Anda." });
  const { status, title, description, location_text, wage_offered } = req.body ?? {};
  if (status && !["draft", "published", "unpublished"].includes(status)) {
    return res.status(400).json({ error: "Status lowongan tidak valid." });
  }
  let wage = null;
  if (wage_offered != null && wage_offered !== "") {
    wage = parseInt(wage_offered, 10);
    if (!wage || wage <= 0) return res.status(400).json({ error: "Upah harus angka positif." });
    const { standar, wajar } = cekUpah(job.category, wage);
    if (!wajar) {
      return res.status(422).json({
        error: `Upah di bawah standar wajar Rp ${standar.toLocaleString("id-ID")}/hari.`,
      });
    }
  }
  db.prepare(
    `UPDATE jobs SET
      status = COALESCE(?, status),
      title = COALESCE(?, title),
      description = COALESCE(?, description),
      location_text = COALESCE(?, location_text),
      wage_offered = COALESCE(?, wage_offered)
     WHERE id = ?`
  ).run(
    status ?? null,
    title != null ? String(title).trim() : null,
    description != null ? String(description).trim() : null,
    location_text != null ? String(location_text).trim() : null,
    wage,
    req.params.id
  );
  res.json({ ok: true });
});

// Pelamar sebuah lowongan — hanya pemilik lowongan
r.get("/:id/applications", requireAuth, (req, res) => {
  const job = db.prepare("SELECT employer_id FROM jobs WHERE id = ?").get(req.params.id);
  if (!job) return res.status(404).json({ error: "Lowongan tidak ditemukan." });
  if (job.employer_id !== req.userId) return res.status(403).json({ error: "Bukan lowongan milik Anda." });
  res.json(
    db
      .prepare(
        `SELECT a.*, p.full_name AS worker_name, p.verified_status AS worker_verified,
                g.id AS agreement_id, g.agreement_code, g.status AS agreement_status
         FROM applications a
         JOIN profiles p ON p.id = a.worker_id
         LEFT JOIN agreements g ON g.application_id = a.id
         WHERE a.job_id = ?
         ORDER BY a.created_at DESC`
      )
      .all(req.params.id)
  );
});

r.post("/:id/apply", requireAuth, (req, res) => {
  const me = db.prepare("SELECT role, full_name FROM profiles WHERE id = ?").get(req.userId);
  if (me?.role !== "worker") return res.status(403).json({ error: "Hanya pekerja yang bisa melamar." });
  const job = db
    .prepare("SELECT status, employer_id, title FROM jobs WHERE id = ?")
    .get(req.params.id);
  if (!job || job.status !== "published") return res.status(404).json({ error: "Lowongan tidak tersedia." });
  if (job.employer_id === req.userId) {
    return res.status(400).json({ error: "Anda tidak bisa melamar lowongan sendiri." });
  }
  try {
    const id = uuid();
    db.prepare("INSERT INTO applications (id, job_id, worker_id) VALUES (?, ?, ?)").run(
      id,
      req.params.id,
      req.userId
    );
    notify(job.employer_id, {
      type: "application_new",
      title: "Pelamar baru",
      body: `${me.full_name ?? "Pekerja"} melamar “${job.title}”.`,
      link: "/pemberi",
    });
    res.status(201).json({ id });
  } catch {
    res.status(409).json({ error: "Anda sudah melamar lowongan ini." });
  }
});

export default r;
