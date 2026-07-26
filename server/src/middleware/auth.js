import jwt from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET ?? "jaga-dev-secret-ganti-di-produksi";

export function sign(userId) {
  return jwt.sign({ sub: userId }, SECRET, { expiresIn: "7d" });
}

// Pengganti RLS Supabase: setiap route memverifikasi identitas via JWT,
// lalu memeriksa kepemilikan/keterlibatan pada level query.
export function requireAuth(req, res, next) {
  const h = req.headers.authorization ?? "";
  const token = h.startsWith("Bearer ") ? h.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Butuh login untuk mengakses ini." });
  try {
    req.userId = jwt.verify(token, SECRET).sub;
    next();
  } catch {
    res.status(401).json({ error: "Sesi tidak valid atau kedaluwarsa. Masuk ulang." });
  }
}

// Auth opsional: set req.userId jika token valid, lanjut tanpa error jika tidak.
export function optionalAuth(req, _res, next) {
  const h = req.headers.authorization ?? "";
  const token = h.startsWith("Bearer ") ? h.slice(7) : null;
  if (token) {
    try {
      req.userId = jwt.verify(token, SECRET).sub;
    } catch {
      req.userId = undefined;
    }
  }
  next();
}
