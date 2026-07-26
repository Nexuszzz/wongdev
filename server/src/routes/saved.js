import { Router } from "express";
import { db } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const r = Router();

r.get("/", requireAuth, (req, res) => {
  const rows = db
    .prepare(
      `SELECT j.*, p.full_name AS employer_name, s.created_at AS saved_at
       FROM saved_jobs s
       JOIN jobs j ON j.id = s.job_id
       JOIN profiles p ON p.id = j.employer_id
       WHERE s.user_id = ?
       ORDER BY s.created_at DESC`
    )
    .all(req.userId);
  res.json(rows);
});

r.post("/:jobId", requireAuth, (req, res) => {
  const job = db
    .prepare("SELECT id, status FROM jobs WHERE id = ?")
    .get(req.params.jobId);
  if (!job || job.status !== "published") {
    return res.status(404).json({ error: "Lowongan tidak tersedia." });
  }
  try {
    db.prepare("INSERT INTO saved_jobs (user_id, job_id) VALUES (?, ?)").run(
      req.userId,
      job.id
    );
  } catch {
    return res.json({ ok: true, already: true });
  }
  res.status(201).json({ ok: true });
});

r.delete("/:jobId", requireAuth, (req, res) => {
  db.prepare("DELETE FROM saved_jobs WHERE user_id = ? AND job_id = ?").run(
    req.userId,
    req.params.jobId
  );
  res.json({ ok: true });
});

export default r;
