"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import StampBadge from "./StampBadge";
import Toggle from "./Toggle";
import { Button, Input } from "./ui";

const TABS = [
  { id: "profil", label: "Profil" },
  { id: "akun", label: "Akun & Keamanan" },
  { id: "notifikasi", label: "Notifikasi" },
  { id: "privasi", label: "Privasi & Verifikasi" },
] as const;

type TabId = (typeof TABS)[number]["id"];

function EditRow({
  label,
  value,
  type = "text",
  onSave,
}: {
  label: string;
  value: string;
  type?: string;
  onSave: (v: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  return (
    <div className="border-b border-ink/10 py-4 last:border-b-0">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm font-medium">{label}</p>
          {!editing && (
            <p className="mt-0.5 text-sm text-ink/60">
              {type === "password" ? "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022" : value || "Belum diisi"}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            setDraft(type === "password" ? "" : value);
            setEditing((e) => !e);
          }}
          className="nav-link text-sm font-medium text-stamp-blue"
        >
          {editing ? "Batal" : "Ubah"}
        </button>
      </div>
      <AnimatePresence initial={false}>
        {editing && (
          <motion.form
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="overflow-hidden"
            onSubmit={(e) => {
              e.preventDefault();
              onSave(draft);
              setEditing(false);
            }}
          >
            <div className="flex gap-2 pt-3">
              <Input
                value={draft}
                type={type}
                onChange={(e) => setDraft(e.target.value)}
                autoFocus
              />
              <Button type="submit">Simpan</Button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function SettingsPanel() {
  const reduce = useReducedMotion();
  const [tab, setTab] = useState<TabId>("profil");
  const [toast, setToast] = useState("");

  // Profil
  const [nama, setNama] = useState("Andi Pratama");
  const [hp, setHp] = useState("");
  const [lokasi, setLokasi] = useState("Coblong, Bandung");
  const [keahlian, setKeahlian] = useState(["Tukang Kebun", "Buruh Angkut", "Kurir"]);
  const [skillBaru, setSkillBaru] = useState("");

  // Akun
  const [email, setEmail] = useState("andi.pratama@email.com");
  const [perangkat, setPerangkat] = useState([
    { id: "d1", nama: "Chrome · Android", info: "Aktif sekarang · Bandung" },
    { id: "d2", nama: "Chrome · Windows", info: "2 hari lalu · Bandung" },
  ]);

  // Notifikasi
  const [notif, setNotif] = useState<Record<string, boolean>>({
    pesan: true,
    lamaran: true,
    lowongan: true,
    ringkasan: false,
    produk: false,
  });

  // Privasi
  const [verif, setVerif] = useState<"none" | "pending" | "verified">("none");
  const [publik, setPublik] = useState(true);
  const [bukuPublik, setBukuPublik] = useState(true);
  const [konfirmasiHapus, setKonfirmasiHapus] = useState(false);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (verif !== "pending") return;
    const t = setTimeout(() => {
      setVerif("verified");
      setToast("Identitas terverifikasi");
    }, 1200);
    return () => clearTimeout(t);
  }, [verif]);

  const simpan = (msg: string) => setToast(msg);

  const NOTIF_ITEMS: { key: string; judul: string; desc: string }[] = [
    { key: "pesan", judul: "Pesan baru", desc: "Saat pemberi kerja atau pekerja mengirim pesan." },
    { key: "lamaran", judul: "Lamaran & tawaran", desc: "Status lamaran berubah atau ada tawaran kerja." },
    { key: "lowongan", judul: "Lowongan cocok", desc: "Lowongan baru sesuai keahlian dan radius Anda." },
    { key: "ringkasan", judul: "Ringkasan mingguan", desc: "Rekap entri buku kerja dan upah tiap Senin." },
    { key: "produk", judul: "Kabar produk", desc: "Fitur baru dan tips memakai JAGA." },
  ];

  return (
    <div className="grid items-start gap-8 md:grid-cols-[220px_1fr]">
      {/* Navigasi tab */}
      <nav className="flex gap-1 overflow-x-auto md:sticky md:top-20 md:flex-col" aria-label="Pengaturan">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`relative whitespace-nowrap rounded-md px-3 py-2 text-left text-sm transition-colors ${
              tab === t.id ? "font-semibold text-stamp-blue" : "text-ink/70 hover:text-ink"
            }`}
          >
            {tab === t.id && (
              <motion.span
                layoutId="tab-aktif"
                transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 40 }}
                className="absolute inset-0 rounded-md bg-stamp-blue/10"
              />
            )}
            <span className="relative">{t.label}</span>
          </button>
        ))}
      </nav>

      {/* Panel */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.section
          key={tab}
          initial={reduce ? {} : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? {} : { opacity: 0, y: -8 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
          className="rounded-lg border border-ink/15 bg-white p-6"
        >
          {tab === "profil" && (
            <>
              <h2 className="font-display text-xl font-semibold">Profil</h2>
              <p className="mt-1 text-sm text-ink/60">
                Data ini tampil di buku kerja dan dilihat pemberi kerja.
              </p>
              <div className="mt-5 flex items-center gap-4 border-b border-ink/10 pb-5">
                <div className="flex h-16 w-16 items-center justify-center rounded-md bg-stamp-blue font-display text-2xl font-bold text-white">
                  {nama.split(" ").map((k) => k[0]).join("").slice(0, 2)}
                </div>
                <div>
                  <p className="font-display font-semibold">{nama}</p>
                  <button
                    type="button"
                    onClick={() => simpan("Foto profil diperbarui")}
                    className="nav-link mt-1 text-sm font-medium text-stamp-blue"
                  >
                    Ganti foto
                  </button>
                </div>
              </div>
              <EditRow label="Nama lengkap" value={nama} onSave={(v) => { setNama(v); simpan("Nama diperbarui"); }} />
              <EditRow label="Nomor HP" value={hp} type="tel" onSave={(v) => { setHp(v); simpan("Nomor HP diperbarui"); }} />
              <EditRow label="Lokasi" value={lokasi} onSave={(v) => { setLokasi(v); simpan("Lokasi diperbarui"); }} />
              <div className="pt-4">
                <p className="text-sm font-medium">Keahlian</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <AnimatePresence initial={false}>
                    {keahlian.map((s) => (
                      <motion.span
                        key={s}
                        layout
                        initial={reduce ? {} : { opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={reduce ? {} : { opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.15 }}
                        className="flex items-center gap-1.5 rounded-full border border-ink/15 px-2.5 py-1 font-mono text-[11px] text-ink/70"
                      >
                        {s}
                        <button
                          type="button"
                          aria-label={`Hapus keahlian ${s}`}
                          onClick={() => setKeahlian((k) => k.filter((x) => x !== s))}
                          className="text-ink/40 hover:text-alert"
                        >
                          ×
                        </button>
                      </motion.span>
                    ))}
                  </AnimatePresence>
                </div>
                <form
                  className="mt-3 flex gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const v = skillBaru.trim();
                    if (!v || keahlian.includes(v)) return;
                    setKeahlian((k) => [...k, v]);
                    setSkillBaru("");
                    simpan("Keahlian ditambahkan");
                  }}
                >
                  <Input
                    value={skillBaru}
                    onChange={(e) => setSkillBaru(e.target.value)}
                    placeholder="Tambah keahlian, mis. Penjahit"
                  />
                  <Button type="submit" variant="outline">
                    Tambah
                  </Button>
                </form>
              </div>
            </>
          )}

          {tab === "akun" && (
            <>
              <h2 className="font-display text-xl font-semibold">Akun &amp; Keamanan</h2>
              <p className="mt-1 text-sm text-ink/60">Kelola cara Anda masuk ke JAGA.</p>
              <div className="mt-4">
                <EditRow label="Email" value={email} type="email" onSave={(v) => { setEmail(v); simpan("Email diperbarui"); }} />
                <EditRow label="Kata sandi" value="rahasia" type="password" onSave={() => simpan("Kata sandi diperbarui")} />
              </div>
              <div className="mt-6">
                <p className="text-sm font-medium">Perangkat masuk</p>
                <ul className="mt-2 space-y-2">
                  <AnimatePresence initial={false}>
                    {perangkat.map((d) => (
                      <motion.li
                        key={d.id}
                        layout
                        exit={reduce ? {} : { opacity: 0, x: 16 }}
                        transition={{ duration: 0.18 }}
                        className="flex items-center justify-between rounded-md border border-ink/10 px-3 py-2.5"
                      >
                        <div>
                          <p className="text-sm font-medium">{d.nama}</p>
                          <p className="font-mono text-xs text-ink/50">{d.info}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setPerangkat((p) => p.filter((x) => x.id !== d.id));
                            simpan("Perangkat dikeluarkan");
                          }}
                          className="text-sm font-medium text-alert hover:underline"
                        >
                          Keluarkan
                        </button>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              </div>
            </>
          )}

          {tab === "notifikasi" && (
            <>
              <h2 className="font-display text-xl font-semibold">Notifikasi</h2>
              <p className="mt-1 text-sm text-ink/60">
                Pilih kabar mana yang dikirim ke email Anda.
              </p>
              <ul className="mt-4">
                {NOTIF_ITEMS.map((n) => (
                  <li
                    key={n.key}
                    className="flex items-center justify-between gap-4 border-b border-ink/10 py-4 last:border-b-0"
                  >
                    <div>
                      <p className="text-sm font-medium">{n.judul}</p>
                      <p className="mt-0.5 text-sm text-ink/60">{n.desc}</p>
                    </div>
                    <Toggle
                      on={notif[n.key]}
                      label={n.judul}
                      onChange={(v) => {
                        setNotif((s) => ({ ...s, [n.key]: v }));
                        simpan(v ? `Notifikasi \u201c${n.judul}\u201d aktif` : `Notifikasi \u201c${n.judul}\u201d mati`);
                      }}
                    />
                  </li>
                ))}
              </ul>
            </>
          )}

          {tab === "privasi" && (
            <>
              <h2 className="font-display text-xl font-semibold">Privasi &amp; Verifikasi</h2>
              <div className="mt-4 rounded-lg border border-ink/15 bg-paper p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-display font-semibold">Verifikasi identitas (KTP)</p>
                    <p className="mt-0.5 text-sm text-ink/60">
                      Profil terverifikasi 5× lebih dipercaya pemberi kerja.
                    </p>
                  </div>
                  {verif === "verified" ? (
                    <StampBadge label="TERVERIFIKASI" />
                  ) : verif === "pending" ? (
                    <span className="animate-pulse border border-stamp-blue px-2 py-0.5 font-mono text-xs text-stamp-blue">
                      MEMERIKSA…
                    </span>
                  ) : (
                    <Button type="button" onClick={() => setVerif("pending")}>
                      Ajukan Verifikasi
                    </Button>
                  )}
                </div>
              </div>
              <ul className="mt-4">
                <li className="flex items-center justify-between gap-4 border-b border-ink/10 py-4">
                  <div>
                    <p className="text-sm font-medium">Profil publik</p>
                    <p className="mt-0.5 text-sm text-ink/60">
                      Pemberi kerja bisa menemukan profil Anda lewat pencarian.
                    </p>
                  </div>
                  <Toggle on={publik} label="Profil publik" onChange={(v) => { setPublik(v); simpan(v ? "Profil terlihat publik" : "Profil disembunyikan"); }} />
                </li>
                <li className="flex items-center justify-between gap-4 py-4">
                  <div>
                    <p className="text-sm font-medium">Buku kerja terlihat</p>
                    <p className="mt-0.5 text-sm text-ink/60">
                      Entri selesai (tanpa nominal upah) tampil di profil publik Anda.
                    </p>
                  </div>
                  <Toggle on={bukuPublik} label="Buku kerja terlihat" onChange={(v) => { setBukuPublik(v); simpan(v ? "Buku kerja terlihat" : "Buku kerja disembunyikan"); }} />
                </li>
              </ul>
              <div className="mt-6 rounded-lg border border-alert/40 p-5">
                <p className="font-display font-semibold text-alert">Hapus akun</p>
                <p className="mt-0.5 text-sm text-ink/60">
                  Buku kerja dan semua kesepakatan Anda akan hilang permanen. Tindakan ini tidak
                  bisa dibatalkan.
                </p>
                {konfirmasiHapus ? (
                  <div className="mt-3 flex gap-2">
                    <Button type="button" variant="danger" onClick={() => { setKonfirmasiHapus(false); simpan("Permintaan hapus akun dibatalkan (demo)"); }}>
                      Ya, hapus permanen
                    </Button>
                    <Button type="button" variant="outline" onClick={() => setKonfirmasiHapus(false)}>
                      Batal
                    </Button>
                  </div>
                ) : (
                  <Button type="button" variant="danger" className="mt-3" onClick={() => setKonfirmasiHapus(true)}>
                    Hapus Akun
                  </Button>
                )}
              </div>
            </>
          )}
        </motion.section>
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: 16, x: "-50%" }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            role="status"
            className="fixed bottom-6 left-1/2 z-50 rounded-md bg-ink px-4 py-2.5 text-sm text-paper shadow-lg"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
