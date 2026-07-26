"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { gantiPassword, updateSettings } from "@/app/actions";
import StampBadge from "./StampBadge";
import { Button, Input, Note, Select } from "./ui";
import { KATEGORI } from "@/lib/wage";

const TABS = [
  { id: "profil", label: "Profil" },
  { id: "akun", label: "Akun & Keamanan" },
  { id: "privasi", label: "Privasi & Verifikasi" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export type SettingsInitial = {
  full_name: string;
  phone: string;
  location_text: string;
  email: string;
  role: string;
  verified_status: string;
  categories: string[];
  has_google?: boolean;
};

export default function SettingsPanel({
  initial,
  error,
  sukses,
}: {
  initial: SettingsInitial;
  error?: string;
  sukses?: string;
}) {
  const reduce = useReducedMotion();
  const [tab, setTab] = useState<TabId>("profil");
  const [keahlian, setKeahlian] = useState<string[]>(initial.categories);
  const [verif, setVerif] = useState(initial.verified_status);

  return (
    <div className="grid items-start gap-8 md:grid-cols-[220px_1fr]">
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

      <div>
        <Note message={error} />
        <Note message={sukses} tone="success" />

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
                  Disimpan ke server — tampil di buku kerja dan pencarian.
                </p>
                <form action={updateSettings} className="mt-5 space-y-4">
                  <input type="hidden" name="sync_categories" value="1" />
                  {keahlian.map((c) => (
                    <input key={c} type="hidden" name="categories" value={c} />
                  ))}
                  <label className="block">
                    <span className="mb-1 block text-sm font-medium">Nama lengkap</span>
                    <Input name="full_name" defaultValue={initial.full_name} required />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-sm font-medium">Nomor HP</span>
                    <Input name="phone" type="tel" defaultValue={initial.phone} />
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-sm font-medium">Lokasi</span>
                    <Input
                      name="location_text"
                      defaultValue={initial.location_text}
                      placeholder="Contoh: Coblong, Bandung"
                    />
                  </label>
                  {initial.role === "worker" && (
                    <div>
                      <p className="text-sm font-medium">Keahlian</p>
                      <div className="mt-2 grid grid-cols-2 gap-2">
                        {Object.entries(KATEGORI).map(([key, k]) => (
                          <label
                            key={key}
                            className="cursor-pointer rounded-md border border-ink/20 p-2 text-sm has-[:checked]:border-stamp-blue has-[:checked]:bg-blue-50"
                          >
                            <input
                              type="checkbox"
                              className="mr-2"
                              checked={keahlian.includes(key)}
                              onChange={(e) => {
                                setKeahlian((prev) =>
                                  e.target.checked
                                    ? [...prev, key]
                                    : prev.filter((x) => x !== key)
                                );
                              }}
                            />
                            {k.label}
                          </label>
                        ))}
                      </div>
                    </div>
                  )}
                  <Button type="submit">Simpan profil</Button>
                </form>
              </>
            )}

            {tab === "akun" && (
              <>
                <h2 className="font-display text-xl font-semibold">Akun &amp; Keamanan</h2>
                <form action={updateSettings} className="mt-4 space-y-4">
                  <label className="block">
                    <span className="mb-1 block text-sm font-medium">Email</span>
                    <Input name="email" type="email" defaultValue={initial.email} required />
                  </label>
                  <input type="hidden" name="full_name" value={initial.full_name} />
                  {keahlian.map((c) => (
                    <input key={c} type="hidden" name="categories" value={c} />
                  ))}
                  <Button type="submit" variant="outline">
                    Simpan email
                  </Button>
                </form>

                <div className="mt-8 border-t border-ink/10 pt-6">
                  <h3 className="font-display font-semibold">Ganti kata sandi</h3>
                  {initial.has_google && (
                    <p className="mt-1 text-xs text-ink/50">
                      Akun Google: Anda tetap bisa set sandi untuk login email.
                    </p>
                  )}
                  <form action={gantiPassword} className="mt-3 space-y-3">
                    <label className="block">
                      <span className="mb-1 block text-sm font-medium">Sandi saat ini</span>
                      <Input name="current_password" type="password" required />
                    </label>
                    <label className="block">
                      <span className="mb-1 block text-sm font-medium">Sandi baru (min. 8)</span>
                      <Input name="new_password" type="password" minLength={8} required />
                    </label>
                    <Button type="submit">Perbarui sandi</Button>
                  </form>
                </div>
              </>
            )}

            {tab === "privasi" && (
              <>
                <h2 className="font-display text-xl font-semibold">Privasi &amp; Verifikasi</h2>
                <div className="mt-4 rounded-lg border border-ink/15 bg-paper p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-display font-semibold">Status verifikasi</p>
                      <p className="mt-0.5 text-sm text-ink/60">
                        Verifikasi KTP sungguhan belum tersedia. Anda bisa menandai status untuk demo
                        internal (disimpan di server).
                      </p>
                    </div>
                    {verif === "verified" ? (
                      <StampBadge label="TERVERIFIKASI" />
                    ) : (
                      <span className="border border-ink/25 px-2 py-0.5 font-mono text-xs text-ink/50">
                        {verif.toUpperCase()}
                      </span>
                    )}
                  </div>
                  <form action={updateSettings} className="mt-4 flex flex-wrap items-end gap-3">
                    <input type="hidden" name="full_name" value={initial.full_name} />
                    {keahlian.map((c) => (
                      <input key={c} type="hidden" name="categories" value={c} />
                    ))}
                    <label className="block">
                      <span className="mb-1 block text-sm font-medium">Ubah status</span>
                      <Select
                        name="verified_status"
                        defaultValue={verif}
                        onChange={(e) => setVerif(e.target.value)}
                      >
                        <option value="unverified">Belum verifikasi</option>
                        <option value="pending">Menunggu</option>
                        <option value="verified">Terverifikasi</option>
                      </Select>
                    </label>
                    <Button type="submit" variant="outline">
                      Simpan status
                    </Button>
                  </form>
                </div>
                <p className="mt-4 text-xs text-ink/50">
                  Untuk menghapus akun secara permanen, hubungi support (belum otomatis di MVP).
                </p>
              </>
            )}
          </motion.section>
        </AnimatePresence>
      </div>
    </div>
  );
}
