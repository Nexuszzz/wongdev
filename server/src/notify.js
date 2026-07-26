import { db, uuid } from "./db.js";

/** Buat notifikasi in-app untuk satu user. */
export function notify(userId, { type, title, body = null, link = null }) {
  if (!userId) return;
  try {
    db.prepare(
      `INSERT INTO notifications (id, user_id, type, title, body, link)
       VALUES (?, ?, ?, ?, ?, ?)`
    ).run(uuid(), userId, type, title, body, link);
  } catch (e) {
    console.error("notify gagal:", e.message);
  }
}
