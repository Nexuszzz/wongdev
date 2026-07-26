import "dotenv/config";
import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import googleRoutes from "./routes/google.js";
import jobRoutes from "./routes/jobs.js";
import applicationRoutes from "./routes/applications.js";
import agreementRoutes from "./routes/agreements.js";
import conversationRoutes from "./routes/conversations.js";
import workerRoutes from "./routes/workers.js";
import savedRoutes from "./routes/saved.js";
import notificationRoutes from "./routes/notifications.js";
import reportRoutes from "./routes/reports.js";

const app = express();
const FRONTEND = process.env.FRONTEND_URL ?? "http://localhost:3000";

app.use(
  cors({
    origin: [FRONTEND, "http://localhost:3000", "http://127.0.0.1:3000"],
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (_req, res) =>
  res.json({
    ok: true,
    service: "jaga-server",
    google_oauth: Boolean(
      process.env.GOOGLE_CLIENT_ID &&
        process.env.GOOGLE_CLIENT_SECRET &&
        !String(process.env.GOOGLE_CLIENT_ID).startsWith("xxxx")
    ),
  })
);

app.use("/api/auth/google", googleRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/agreements", agreementRoutes);
app.use("/api/conversations", conversationRoutes);
app.use("/api/workers", workerRoutes);
app.use("/api/saved", savedRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/reports", reportRoutes);

app.use((req, res) => {
  res.status(404).json({ error: `Endpoint tidak ditemukan: ${req.method} ${req.path}` });
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Terjadi kesalahan di server. Coba lagi." });
});

const PORT = process.env.PORT ?? 4000;
app.listen(PORT, () => {
  console.log(`JAGA server berjalan di http://localhost:${PORT}`);
  console.log(
    `Google OAuth: ${
      process.env.GOOGLE_CLIENT_ID && !String(process.env.GOOGLE_CLIENT_ID).startsWith("xxxx")
        ? "aktif"
        : "belum dikonfigurasi"
    }`
  );
});
