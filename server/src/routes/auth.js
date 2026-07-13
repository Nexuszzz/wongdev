import { Router } from "express";
import bcrypt from "bcryptjs";
import { db, uuid } from "../db.js";
import { sign, requireAuth } from "../middleware/auth.js";

const r = Router();

r.post("/signup", (req, res) => {
  const { email, password, full_name, role } = req.body ?? {};
  if (!email || !password || password.length < 8 || !full_name || !["worker", "employer"].includes(role)) {
    return res.status(400).json({ error: "Lengkapi nama, email, kata sandi (min. 8 karakter), dan peran." });
  }
  if (db.prepare("SELECT 1 FROM users WHERE email = ?").get(email)) {
    return res.status(409).json({ error: "Email sudah terdaftar. Gunakan halaman masuk." });
  }
  const id = uuid();
  const tx = db.transaction(() => {
    db.prepare("INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)").run(
      id, email, bcrypt.hashSync(password, 10)
    );
    db.prepare("INSERT INTO profiles (id, full_name, role) VALUES (?, ?, ?)").run(id, full_name, role);
  });
  tx();
  res.status(201).json({ token: sign(id), profile: { id, full_name, role } });
});

r.post("/login", (req, res) => {
  const { email, password } = req.body ?? {};
  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email ?? "");
  if (!user || !bcrypt.compareSync(password ?? "", user.password_hash)) {
    return res.status(401).json({ error: "Email atau kata sandi salah." });
  }
  const profile = db.prepare("SELECT id, full_name, role, verified_status FROM profiles WHERE id = ?").get(user.id);
  res.json({ token: sign(user.id), profile });
});

r.get("/me", requireAuth, (req, res) => {
  const profile = db.prepare("SELECT * FROM profiles WHERE id = ?").get(req.userId);
  if (!profile) return res.status(404).json({ error: "Profil tidak ditemukan." });
  const categories = db
    .prepare("SELECT category, competency_score FROM worker_categories WHERE profile_id = ?")
    .all(req.userId);
  res.json({ ...profile, categories });
});

r.patch("/me", requireAuth, (req, res) => {
  const { full_name, phone, role, categories } = req.body ?? {};
  const tx = db.transaction(() => {
    db.prepare(
      "UPDATE profiles SET full_name = COALESCE(?, full_name), phone = COALESCE(?, phone), role = COALESCE(?, role) WHERE id = ?"
    ).run(full_name ?? null, phone ?? null, role ?? null, req.userId);
    if (Array.isArray(categories)) {
      db.prepare("DELETE FROM worker_categories WHERE profile_id = ?").run(req.userId);
      const ins = db.prepare("INSERT INTO worker_categories (profile_id, category) VALUES (?, ?)");
      for (const c of categories) ins.run(req.userId, String(c));
    }
  });
  tx();
  res.json({ ok: true });
});

export default r;
