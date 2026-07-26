import { Router } from "express";
import bcrypt from "bcryptjs";
import { db, uuid } from "../db.js";
import { sign } from "../middleware/auth.js";

const r = Router();
const FRONTEND_URL = process.env.FRONTEND_URL ?? "http://localhost:3000";
// Redirect flow (opsional). Login utama pakai GIS ID token (tanpa redirect URI).
const REDIRECT_URI =
  process.env.GOOGLE_REDIRECT_URI ?? `${FRONTEND_URL}/auth/google/callback`;

function findOrCreateGoogleUser(payload, roleHint) {
  const role = roleHint === "employer" ? "employer" : "worker";
  const email = String(payload.email).toLowerCase();

  let user = db.prepare("SELECT * FROM users WHERE google_sub = ? OR email = ?").get(payload.sub, email);

  if (!user) {
    const id = uuid();
    const tx = db.transaction(() => {
      db.prepare(
        "INSERT INTO users (id, email, password_hash, google_sub) VALUES (?, ?, ?, ?)"
      ).run(id, email, bcrypt.hashSync(uuid(), 10), payload.sub);
      db.prepare(
        "INSERT INTO profiles (id, full_name, role, avatar_url) VALUES (?, ?, ?, ?)"
      ).run(id, payload.name ?? email, role, payload.picture ?? null);
    });
    tx();
    user = { id };
  } else if (!user.google_sub) {
    db.prepare("UPDATE users SET google_sub = ? WHERE id = ?").run(payload.sub, user.id);
  }

  const profile = db.prepare("SELECT role, full_name FROM profiles WHERE id = ?").get(user.id);
  if (!profile?.role) {
    db.prepare("UPDATE profiles SET role = ? WHERE id = ?").run(role, user.id);
  }

  return {
    token: sign(user.id),
    role: profile?.role ?? role,
    full_name: profile?.full_name ?? payload.name ?? email,
  };
}

async function tukarCodeDanBuatSesi(code, state, { popup = false } = {}) {
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    throw new Error("Kredensial Google belum dikonfigurasi di server");
  }

  // Popup GIS memakai redirect_uri khusus "postmessage" (tidak perlu di Console).
  // Flow redirect biasa memakai GOOGLE_REDIRECT_URI / frontend callback.
  const redirectUri = popup ? "postmessage" : REDIRECT_URI;

  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code: String(code),
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });
  const tokens = await tokenRes.json();
  if (!tokens.id_token) {
    throw new Error(tokens.error_description ?? tokens.error ?? "ID token tidak diterima dari Google");
  }

  const raw = tokens.id_token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
  const pad = raw + "=".repeat((4 - (raw.length % 4)) % 4);
  const payload = JSON.parse(Buffer.from(pad, "base64").toString("utf8"));
  if (!payload.email || payload.aud !== process.env.GOOGLE_CLIENT_ID) {
    throw new Error("ID token tidak valid");
  }
  if (payload.email_verified === false) {
    throw new Error("Email Google belum terverifikasi");
  }

  return findOrCreateGoogleUser(payload, state);
}

// Login utama: Google Identity Services mengirim id_token (credential) dari browser.
// Tidak butuh Authorized redirect URI — cukup JavaScript origin http://localhost:3000
r.post("/id-token", async (req, res) => {
  try {
    const { credential, role } = req.body ?? {};
    if (!credential) return res.status(400).json({ error: "Credential Google tidak ada." });

    // Verifikasi lewat endpoint resmi Google
    const infoRes = await fetch(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(String(credential))}`
    );
    const payload = await infoRes.json();
    if (!infoRes.ok || payload.error) {
      throw new Error(payload.error_description ?? payload.error ?? "Token Google tidak valid");
    }
    if (payload.aud !== process.env.GOOGLE_CLIENT_ID) {
      throw new Error("Client ID token tidak cocok dengan server");
    }
    if (payload.email_verified === "false" || payload.email_verified === false) {
      throw new Error("Email Google belum terverifikasi");
    }
    // tokeninfo pakai 'sub' dan email
    const sesi = findOrCreateGoogleUser(
      {
        sub: payload.sub,
        email: payload.email,
        name: payload.name,
        picture: payload.picture,
      },
      role
    );
    res.json(sesi);
  } catch (e) {
    console.error("Google id-token gagal:", e);
    res.status(400).json({ error: e.message || "Gagal masuk dengan Google" });
  }
});

// Langkah redirect (cadangan)
r.get("/", (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId || String(clientId).startsWith("xxxx")) {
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
    access_type: "online",
  });
  res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`);
});

r.post("/exchange", async (req, res) => {
  try {
    const { code, state, popup } = req.body ?? {};
    if (!code) return res.status(400).json({ error: "Kode otorisasi tidak ada." });
    const sesi = await tukarCodeDanBuatSesi(code, state, { popup: Boolean(popup) });
    res.json(sesi);
  } catch (e) {
    console.error("Google exchange gagal:", e);
    res.status(400).json({ error: e.message || "Gagal masuk dengan Google" });
  }
});

r.get("/callback", async (req, res) => {
  try {
    const { code, state, error } = req.query;
    if (error || !code) throw new Error(String(error ?? "Kode otorisasi tidak diterima"));
    const sesi = await tukarCodeDanBuatSesi(code, state);
    res.redirect(
      `${FRONTEND_URL}/auth/google?token=${encodeURIComponent(sesi.token)}&role=${encodeURIComponent(sesi.role)}`
    );
  } catch (e) {
    console.error("Google OAuth gagal:", e);
    res.redirect(
      `${FRONTEND_URL}/masuk?error=${encodeURIComponent("Masuk dengan Google gagal: " + (e.message || e))}`
    );
  }
});

export default r;
