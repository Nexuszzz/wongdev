import { Router } from "express";
import bcrypt from "bcryptjs";
import { db, uuid } from "../db.js";
import { sign } from "../middleware/auth.js";

const r = Router();
const SERVER_URL = process.env.SERVER_URL ?? "http://localhost:4000";
const FRONTEND_URL = process.env.FRONTEND_URL ?? "http://localhost:3000";
const REDIRECT_URI = `${SERVER_URL}/api/auth/google/callback`;

// Langkah 1: arahkan ke halaman consent Google (authorization code flow)
r.get("/", (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    return res
      .status(500)
      .send("GOOGLE_CLIENT_ID belum diatur. Isi server/.env sesuai README bagian Google OAuth.");
  }
  const role = req.query.role === "employer" ? "employer" : "worker";
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: REDIRECT_URI,
    response_type: "code",
    scope: "openid email profile",
    state: role,
    prompt: "select_account",
  });
  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
});

// Langkah 2: Google memanggil balik dengan code → tukar jadi ID token,
// find-or-create user, terbitkan JWT JAGA, kembalikan ke frontend.
r.get("/callback", async (req, res) => {
  try {
    const { code, state, error } = req.query;
    if (error || !code) throw new Error(String(error ?? "Kode otorisasi tidak diterima"));
    const role = state === "employer" ? "employer" : "worker";

    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code: String(code),
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: REDIRECT_URI,
        grant_type: "authorization_code",
      }),
    });
    const tokens = await tokenRes.json();
    if (!tokens.id_token) {
      throw new Error(tokens.error_description ?? "ID token tidak diterima dari Google");
    }

    // Decode payload ID token (JWT) + verifikasi audience
    const payload = JSON.parse(
      Buffer.from(tokens.id_token.split(".")[1], "base64").toString("utf8")
    );
    if (!payload.email || payload.aud !== process.env.GOOGLE_CLIENT_ID) {
      throw new Error("ID token tidak valid");
    }

    // Find-or-create: cocokkan via google_sub, lalu email (tautkan akun lama)
    let user = db
      .prepare("SELECT * FROM users WHERE google_sub = ? OR email = ?")
      .get(payload.sub, payload.email);

    if (!user) {
      const id = uuid();
      const tx = db.transaction(() => {
        db.prepare(
          "INSERT INTO users (id, email, password_hash, google_sub) VALUES (?, ?, ?, ?)"
        ).run(id, payload.email, bcrypt.hashSync(uuid(), 10), payload.sub);
        db.prepare(
          "INSERT INTO profiles (id, full_name, role, avatar_url) VALUES (?, ?, ?, ?)"
        ).run(id, payload.name ?? payload.email, role, payload.picture ?? null);
      });
      tx();
      user = { id };
    } else if (!user.google_sub) {
      db.prepare("UPDATE users SET google_sub = ? WHERE id = ?").run(payload.sub, user.id);
    }

    const profile = db.prepare("SELECT role FROM profiles WHERE id = ?").get(user.id);
    const token = sign(user.id);
    res.redirect(
      `${FRONTEND_URL}/auth/google?token=${encodeURIComponent(token)}&role=${profile?.role ?? role}`
    );
  } catch (e) {
    console.error("Google OAuth gagal:", e);
    res.redirect(
      `${FRONTEND_URL}/masuk?error=${encodeURIComponent("Masuk dengan Google gagal: " + e.message)}`
    );
  }
});

export default r;
