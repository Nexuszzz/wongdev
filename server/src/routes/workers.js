import { Router } from "express";
import { db } from "../db.js";

const r = Router();

// Daftar pekerja aktif (publik) — untuk halaman Cari Pekerja
r.get("/", (req, res) => {
  const { kategori, q, verified } = req.query;

  let sql = `
    SELECT p.id, p.full_name, p.verified_status, p.location_text, p.avatar_url, p.created_at,
      (SELECT AVG(score * 1.0) FROM ratings WHERE ratee_id = p.id) AS rating_avg,
      (SELECT COUNT(*) FROM agreements g
         JOIN applications a ON a.id = g.application_id
         WHERE a.worker_id = p.id AND g.status = 'completed') AS entry_count
    FROM profiles p
    WHERE p.role = 'worker' AND p.full_name IS NOT NULL AND TRIM(p.full_name) != ''
  `;
  const args = [];

  if (verified === "1" || verified === "true") {
    sql += " AND p.verified_status = 'verified'";
  }
  if (q && String(q).trim()) {
    sql += " AND (p.full_name LIKE ? OR p.location_text LIKE ?)";
    const like = `%${String(q).trim()}%`;
    args.push(like, like);
  }
  if (kategori) {
    sql += ` AND EXISTS (
      SELECT 1 FROM worker_categories wc
      WHERE wc.profile_id = p.id AND wc.category = ?
    )`;
    args.push(kategori);
  }

  sql += " ORDER BY entry_count DESC, p.created_at DESC";

  const workers = db.prepare(sql).all(...args);
  const catStmt = db.prepare("SELECT category FROM worker_categories WHERE profile_id = ?");
  const jejakStmt = db.prepare(
    `SELECT g.agreement_code, j.title, g.start_date AS date, g.agreed_wage AS wage
     FROM agreements g
     JOIN applications a ON a.id = g.application_id
     JOIN jobs j ON j.id = a.job_id
     WHERE a.worker_id = ? AND g.status = 'completed'
     ORDER BY g.created_at DESC
     LIMIT 5`
  );

  res.json(
    workers.map((w) => ({
      id: w.id,
      full_name: w.full_name,
      verified_status: w.verified_status,
      location_text: w.location_text,
      avatar_url: w.avatar_url,
      rating_avg: w.rating_avg != null ? Math.round(w.rating_avg * 10) / 10 : null,
      entry_count: w.entry_count ?? 0,
      categories: catStmt.all(w.id).map((c) => c.category),
      jejak: jejakStmt.all(w.id),
    }))
  );
});

r.get("/:id", (req, res) => {
  const w = db
    .prepare(
      `SELECT p.id, p.full_name, p.verified_status, p.location_text, p.avatar_url, p.role
       FROM profiles p WHERE p.id = ? AND p.role = 'worker'`
    )
    .get(req.params.id);
  if (!w) return res.status(404).json({ error: "Pekerja tidak ditemukan." });

  const categories = db
    .prepare("SELECT category, competency_score FROM worker_categories WHERE profile_id = ?")
    .all(w.id)
    .map((c) => c.category);

  const rating = db
    .prepare("SELECT AVG(score * 1.0) AS avg, COUNT(*) AS n FROM ratings WHERE ratee_id = ?")
    .get(w.id);

  const jejak = db
    .prepare(
      `SELECT g.id, g.agreement_code, j.title, g.start_date AS date, g.agreed_wage AS wage, g.status,
              e.full_name AS employer_name
       FROM agreements g
       JOIN applications a ON a.id = g.application_id
       JOIN jobs j ON j.id = a.job_id
       JOIN profiles e ON e.id = j.employer_id
       WHERE a.worker_id = ?
       ORDER BY g.created_at DESC`
    )
    .all(w.id);

  res.json({
    ...w,
    categories,
    rating_avg: rating?.avg != null ? Math.round(rating.avg * 10) / 10 : null,
    rating_count: rating?.n ?? 0,
    entry_count: jejak.filter((j) => j.status === "completed").length,
    jejak,
  });
});

export default r;
