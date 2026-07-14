import "dotenv/config"; // muat server/.env sebelum modul lain membaca process.env
import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import googleRoutes from "./routes/google.js";
import jobRoutes from "./routes/jobs.js";
import applicationRoutes from "./routes/applications.js";
import agreementRoutes from "./routes/agreements.js";
import conversationRoutes from "./routes/conversations.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/health", (_req, res) =>
  res.json({
    ok: true,
    service: "jaga-server",
    google_oauth: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
  })
);

app.use("/api/auth/google", googleRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/agreements", agreementRoutes);
app.use("/api/conversations", conversationRoutes);

// Penanganan error terpusat — pesan jelas, tanpa bocoran internal
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Terjadi kesalahan di server. Coba lagi." });
});

const PORT = process.env.PORT ?? 4000;
app.listen(PORT, () => console.log(`JAGA server berjalan di http://localhost:${PORT}`));
