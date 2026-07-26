import { Router } from "express";
import bcrypt from "bcryptjs";
import { randomBytes } from "crypto";
import { db, uuid } from "../db.js";
import { sign, requireAuth } from "../middleware/auth.js";

const r = Router();
const FRONTEND = process.env.FRONTEND_URL ?? "http://localhost:3000";

r.post("/signup", (req, res) => {
  const { email, password, full_name, role } = req.body ?? {};
  const emailNorm = String(email ?? "").trim().toLowerCase();
  const name = String(full_name ?? "").trim();
  if (!emailNorm || !password || String(password).length < 8 || !name || !["worker", "employer"].includes(role)) {
    return res.status(400).json({ error: "Lengkapi nama, email, kata sandi (min. 8 karakter), dan peran." });
  }
  if (db.prepare("SELECT 1 FROM users WHERE email = ?").get(emailNorm)) {
    return res.status(409).json({ error: "Email sudah terdaftar. Gunakan halaman masuk." });
  }
  const id = uuid();
  try {
    const tx = db.transaction(() => {
      db.prepare("INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)").run(
        id,
        emailNorm,
        bcrypt.hashSync(String(password), 10)
      );
      db.prepare("INSERT INTO profiles (id, full_name, role) VALUES (?, ?, ?)").run(id, name, role);
    });
    tx();
  } catch (e) {
    console.error("signup gagal:", e);
    return res.status(500).json({ error: "Gagal membuat akun. Coba lagi." });
  }
  res.status(201).json({ token: sign(id), profile: { id, full_name: name, role } });
});

r.post("/login", (req, res) => {
  const emailNorm = String(req.body?.email ?? "").trim().toLowerCase();
  const password = String(req.body?.password ?? "");
  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(emailNorm);
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: "Email atau kata sandi salah." });
  }
  const profile = db
    .prepare("SELECT id, full_name, role, verified_status FROM profiles WHERE id = ?")
    .get(user.id);
  res.json({ token: sign(user.id), profile });
});

r.get("/me", requireAuth, (req, res) => {
  const profile = db.prepare("SELECT * FROM profiles WHERE id = ?").get(req.userId);
  if (!profile) return res.status(404).json({ error: "Profil tidak ditemukan." });
  const categories = db
    .prepare("SELECT category, competency_score FROM worker_categories WHERE profile_id = ?")
    .all(req.userId);
  const user = db.prepare("SELECT email, google_sub FROM users WHERE id = ?").get(req.userId);
  res.json({
    ...profile,
    email: user?.email ?? null,
    has_google: Boolean(user?.google_sub),
    categories,
  });
});

r.patch("/me", requireAuth, (req, res) => {
  const { full_name, phone, role, categories, location_text, verified_status, email } = req.body ?? {};
  if (role != null && !["worker", "employer"].includes(role)) {
    return res.status(400).json({ error: "Peran tidak valid." });
  }
  if (
    verified_status != null &&
    !["unverified", "pending", "verified"].includes(verified_status)
  ) {
    return res.status(400).json({ error: "Status verifikasi tidak valid." });
  }
  try {
    const tx = db.transaction(() => {
      db.prepare(
        `UPDATE profiles SET
          full_name = COALESCE(?, full_name),
          phone = COALESCE(?, phone),
          role = COALESCE(?, role),
          location_text = COALESCE(?, location_text),
          verified_status = COALESCE(?, verified_status)
         WHERE id = ?`
      ).run(
        full_name != null ? String(full_name).trim() : null,
        phone != null ? String(phone).trim() : null,
        role ?? null,
        location_text != null ? String(location_text).trim() : null,
        verified_status ?? null,
        req.userId
      );
      if (Array.isArray(categories)) {
        db.prepare("DELETE FROM worker_categories WHERE profile_id = ?").run(req.userId);
        const ins = db.prepare("INSERT INTO worker_categories (profile_id, category) VALUES (?, ?)");
        for (const c of categories) {
          if (c) ins.run(req.userId, String(c));
        }
      }
      if (email != null && String(email).trim()) {
        const emailNorm = String(email).trim().toLowerCase();
        const taken = db
          .prepare("SELECT id FROM users WHERE email = ? AND id != ?")
          .get(emailNorm, req.userId);
        if (taken) throw new Error("EMAIL_TAKEN");
        db.prepare("UPDATE users SET email = ? WHERE id = ?").run(emailNorm, req.userId);
      }
    });
    tx();
  } catch (e) {
    if (e.message === "EMAIL_TAKEN") {
      return res.status(409).json({ error: "Email sudah dipakai akun lain." });
    }
    console.error("patch me gagal:", e);
    return res.status(500).json({ error: "Gagal menyimpan profil." });
  }
  res.json({ ok: true });
});

// Ganti kata sandi (butuh sandi lama)
r.post("/change-password", requireAuth, (req, res) => {
  const { current_password, new_password } = req.body ?? {};
  if (!new_password || String(new_password).length < 8) {
    return res.status(400).json({ error: "Kata sandi baru minimal 8 karakter." });
  }
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.userId);
  if (!user) return res.status(404).json({ error: "Akun tidak ditemukan." });
  if (!bcrypt.compareSync(String(current_password ?? ""), user.password_hash)) {
    return res.status(401).json({ error: "Kata sandi saat ini salah." });
  }
  db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(
    bcrypt.hashSync(String(new_password), 10),
    req.userId
  );
  res.json({ ok: true });
});

// Lupa password: selalu balas ok (anti email enumeration). Token dicatat di log server untuk dev.
r.post("/forgot-password", (req, res) => {
  const emailNorm = String(req.body?.email ?? "").trim().toLowerCase();
  if (!emailNorm) return res.status(400).json({ error: "Isi email Anda." });

  const user = db.prepare("SELECT id FROM users WHERE email = ?").get(emailNorm);
  let reset_token = null;
  if (user) {
    const token = randomBytes(24).toString("hex");
    const id = uuid();
    db.prepare("DELETE FROM password_resets WHERE user_id = ? AND used_at IS NULL").run(user.id);
    db.prepare(
      `INSERT INTO password_resets (id, user_id, token, expires_at)
       VALUES (?, ?, ?, datetime('now', '+1 hour'))`
    ).run(id, user.id, token);
    reset_token = token;
    console.log(`[lupa-password] ${emailNorm} → ${FRONTEND}/lupa-password/reset?token=${token}`);
  }

  res.json({
    ok: true,
    message:
      "Jika email terdaftar, tautan atur ulang sandi dibuat. Cek email (atau log server di mode dev).",
    // Hanya untuk development lokal — memudahkan uji tanpa SMTP
    ...(process.env.NODE_ENV !== "production" && reset_token
      ? { reset_token, reset_url: `${FRONTEND}/lupa-password/reset?token=${reset_token}` }
      : {}),
  });
});

r.post("/reset-password", (req, res) => {
  const { token, new_password } = req.body ?? {};
  if (!token || !new_password || String(new_password).length < 8) {
    return res.status(400).json({ error: "Token dan kata sandi baru (min. 8) wajib diisi." });
  }
  const row = db
    .prepare(
      `SELECT * FROM password_resets
       WHERE token = ? AND used_at IS NULL AND datetime(expires_at) > datetime('now')`
    )
    .get(String(token));
  if (!row) return res.status(400).json({ error: "Tautan tidak valid atau sudah kedaluwarsa." });

  const tx = db.transaction(() => {
    db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(
      bcrypt.hashSync(String(new_password), 10),
      row.user_id
    );
    db.prepare("UPDATE password_resets SET used_at = datetime('now') WHERE id = ?").run(row.id);
  });
  tx();
  res.json({ ok: true });
});

export default r;
