import { Router } from "express";
import { db, uuid } from "../db.js";
import { requireAuth } from "../middleware/auth.js";
import { cekUpah } from "../wage.js";

const r = Router();

// Publik: hanya lowongan published (padanan policy RLS lama)
r.get("/", (req, res) => {
  const { kategori, upah_min } = req.query;
  let sql = `SELECT j.*, p.full_name AS employer_name FROM jobs j
             JOIN profiles p ON p.id = j.employer_id WHERE j.status = 'published'`;
  const args = [];
  if (kategori) { sql += " AND j.category = ?"; args.push(kategori); }
  const min = parseInt(upah_min, 10);
  if (!isNaN(min)) { sql += " AND j.wage_offered >= ?"; args.push(min); }
  sql += " ORDER BY j.created_at DESC";
  res.json(db.prepare(sql).all(...args));
});

r.get("/:id", (req, res) => {
  const job = db.prepare(
    `SELECT j.*, p.full_name AS employer_name, p.verified_status AS employer_verified
     FROM jobs j JOIN profiles p ON p.id = j.employer_id WHERE j.id = ?`
  ).get(req.params.id);
  if (!job) return res.status(404).json({ error: "Lowongan tidak ditemukan." });
  res.json(job);
});

r.post("/", requireAuth, (req, res) => {
  const me = db.prepare("SELECT role FROM profiles WHERE id = ?").get(req.userId);
  if (me?.role !== "employer") return res.status(403).json({ error: "Hanya pemberi kerja yang bisa memasang lowongan." });
  const { title, category, description, wage_offered } = req.body ?? {};
  const wage = parseInt(wage_offered, 10) || 0;
  if (!title || !category || wage <= 0) {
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
    "INSERT INTO jobs (id, employer_id, title, category, description, wage_offered) VALUES (?, ?, ?, ?, ?, ?)"
  ).run(id, req.userId, title, category, description ?? null, wage);
  res.status(201).json({ id });
});

r.patch("/:id", requireAuth, (req, res) => {
  const job = db.prepare("SELECT employer_id FROM jobs WHERE id = ?").get(req.params.id);
  if (!job) return res.status(404).json({ error: "Lowongan tidak ditemukan." });
  if (job.employer_id !== req.userId) return res.status(403).json({ error: "Bukan lowongan milik Anda." });
  const { status, title, description } = req.body ?? {};
  db.prepare(
    "UPDATE jobs SET status = COALESCE(?, status), title = COALESCE(?, title), description = COALESCE(?, description) WHERE id = ?"
  ).run(status ?? null, title ?? null, description ?? null, req.params.id);
  res.json({ ok: true });
});

// Pelamar sebuah lowongan — hanya pemilik lowongan
r.get("/:id/applications", requireAuth, (req, res) => {
  const job = db.prepare("SELECT employer_id FROM jobs WHERE id = ?").get(req.params.id);
  if (!job) return res.status(404).json({ error: "Lowongan tidak ditemukan." });
  if (job.employer_id !== req.userId) return res.status(403).json({ error: "Bukan lowongan milik Anda." });
  res.json(
    db.prepare(
      `SELECT a.*, p.full_name AS worker_name, g.id AS agreement_id
       FROM applications a JOIN profiles p ON p.id = a.worker_id
       LEFT JOIN agreements g ON g.application_id = a.id
       WHERE a.job_id = ? ORDER BY a.created_at`
    ).all(req.params.id)
  );
});

r.post("/:id/apply", requireAuth, (req, res) => {
  const me = db.prepare("SELECT role FROM profiles WHERE id = ?").get(req.userId);
  if (me?.role !== "worker") return res.status(403).json({ error: "Hanya pekerja yang bisa melamar." });
  const job = db.prepare("SELECT status FROM jobs WHERE id = ?").get(req.params.id);
  if (!job || job.status !== "published") return res.status(404).json({ error: "Lowongan tidak tersedia." });
  try {
    const id = uuid();
    db.prepare("INSERT INTO applications (id, job_id, worker_id) VALUES (?, ?, ?)").run(id, req.params.id, req.userId);
    res.status(201).json({ id });
  } catch {
    res.status(409).json({ error: "Anda sudah melamar lowongan ini." });
  }
});

export default r;
