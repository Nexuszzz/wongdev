"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import StampBadge from "./StampBadge";
import { DEMO_PEKERJA } from "@/lib/demo";
import { rupiah } from "@/lib/format";
import { KATEGORI } from "@/lib/wage";

// Cari Pekerja: filter live + bukti reputasi — jejak buku kerja bisa dibuka
// langsung dari hasil pencarian sebelum menghubungi.
export default function WorkerSearch() {
  const reduce = useReducedMotion();
  const [q, setQ] = useState("");
  const [kat, setKat] = useState("");
  const [verifSaja, setVerifSaja] = useState(false);
  const [radius, setRadius] = useState(10);
  const [terbuka, setTerbuka] = useState<string | null>(null);

  const hasil = useMemo(
    () =>
      DEMO_PEKERJA.filter(
        (p) =>
          (!kat || p.kategori.includes(kat)) &&
          (!verifSaja || p.verified) &&
          p.jarak <= radius &&
          (q.trim() === "" ||
            `${p.nama} ${p.lokasi}`.toLowerCase().includes(q.toLowerCase()))
      ),
    [q, kat, verifSaja, radius]
  );

  return (
    <div>
      {/* Pencarian + filter */}
      <div className="relative">
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink/40"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" d="m21 21-4.35-4.35M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z" />
        </svg>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cari nama pekerja atau lokasi…"
          aria-label="Cari pekerja"
          className="w-full rounded-lg border border-ink/20 bg-white py-3.5 pl-12 pr-4 text-sm shadow-[0_1px_0_rgba(28,43,58,0.05)] transition-shadow focus:shadow-[0_0_0_3px_rgba(27,63,115,0.12)]"
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setKat("")}
          className={`rounded-full border px-4 py-1.5 font-mono text-xs transition-all duration-150 hover:-translate-y-0.5 ${
            kat === "" ? "border-stamp-blue bg-stamp-blue text-white" : "border-ink/20 text-ink/70"
          }`}
        >
          Semua
        </button>
        {Object.entries(KATEGORI).map(([key, k]) => (
          <button
            key={key}
            type="button"
            onClick={() => setKat(kat === key ? "" : key)}
            className={`rounded-full border px-4 py-1.5 font-mono text-xs transition-all duration-150 hover:-translate-y-0.5 ${
              kat === key ? "border-stamp-blue bg-stamp-blue text-white" : "border-ink/20 text-ink/70"
            }`}
          >
            {k.label}
          </button>
        ))}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
        <label className="flex items-center gap-2 text-ink/70">
          <input
            type="checkbox"
            checked={verifSaja}
            onChange={(e) => setVerifSaja(e.target.checked)}
            className="h-4 w-4 accent-[#1B3F73]"
          />
          Terverifikasi saja
        </label>
        <label className="flex items-center gap-2 text-ink/70">
          Radius
          <select
            value={radius}
            onChange={(e) => setRadius(Number(e.target.value))}
            className="rounded-md border border-ink/25 bg-white px-2 py-1 text-sm"
          >
            <option value={2}>2 km</option>
            <option value={5}>5 km</option>
            <option value={10}>10 km</option>
          </select>
        </label>
      </div>

      {/* Hasil */}
      <p className="mt-5 font-mono text-xs text-ink/50">{hasil.length} pekerja ditemukan</p>
      <motion.ul layout={!reduce} className="mt-3 space-y-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {hasil.map((p) => (
            <motion.li
              layout={!reduce}
              key={p.id}
              initial={reduce ? {} : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? {} : { opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="card-elev p-4"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-ink font-display text-lg font-bold text-paper">
                  {p.inisial}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-display font-semibold">{p.nama}</p>
                    {p.verified && (
                      <span className="-rotate-3 border border-stamp-red px-1.5 py-px font-mono text-[9px] font-bold tracking-wider text-stamp-red">
                        TERVERIFIKASI
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 font-mono text-xs text-ink/60">
                    ★ {p.rating} · {p.entri} entri buku kerja · {p.lokasi} ({p.jarak} km)
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {p.kategori.map((k) => (
                      <span
                        key={k}
                        className="rounded-full border border-ink/15 px-2 py-0.5 font-mono text-[11px] text-ink/60"
                      >
                        {KATEGORI[k]?.label ?? k}
                      </span>
                    ))}
                  </div>
                </div>
                <p className="hidden shrink-0 font-mono text-base font-bold text-upah-gold sm:block">
                  {rupiah(p.tarif)}
                  <span className="text-xs font-normal text-ink/50">/hari</span>
                </p>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-dashed border-ink/15 pt-3">
                <button
                  type="button"
                  onClick={() => setTerbuka(terbuka === p.id ? null : p.id)}
                  aria-expanded={terbuka === p.id}
                  className="press rounded-md border border-ink/25 px-4 py-2 text-sm font-medium transition-transform duration-150 hover:-translate-y-0.5"
                >
                  {terbuka === p.id ? "Tutup jejak kerja" : "Lihat jejak kerja"}
                </button>
                <Link
                  href="/pesan?peran=pemberi"
                  className="press rounded-md bg-stamp-blue px-4 py-2 text-sm font-medium text-white transition-transform duration-150 hover:-translate-y-0.5"
                >
                  Hubungi
                </Link>
                <p className="font-mono text-sm font-bold text-upah-gold sm:hidden">
                  {rupiah(p.tarif)}/hari
                </p>
              </div>

              {/* Jejak buku kerja — bukti reputasi, terbuka langsung di hasil */}
              <AnimatePresence initial={false}>
                {terbuka === p.id && (
                  <motion.div
                    initial={reduce ? {} : { height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={reduce ? {} : { height: 0, opacity: 0 }}
                    transition={{ duration: 0.22, ease: "easeOut" }}
                    className="overflow-hidden"
                  >
                    <div className="mt-3 space-y-2">
                      {p.jejak.map((e, i) => (
                        <div
                          key={e.code}
                          className="serrated-left ledger-lines relative flex items-center gap-3 rounded-r-lg border border-ink/15 bg-white py-3 pl-7 pr-3"
                        >
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-mono text-[11px] text-ink/60">
                              {e.code} · {e.date}
                            </p>
                            <p className="truncate font-display text-sm font-semibold">{e.title}</p>
                          </div>
                          <div className="flex shrink-0 flex-col items-end gap-1">
                            <p className="whitespace-nowrap font-mono text-sm font-bold text-upah-gold">
                              {e.wage}
                            </p>
                            <StampBadge label="SELESAI · SAH" delay={reduce ? 0 : 0.1 + i * 0.15} />
                          </div>
                        </div>
                      ))}
                      <p className="text-center font-mono text-[11px] text-ink/40">
                        {p.jejak.length} dari {p.entri} entri tercatat
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>

      {!hasil.length && (
        <div className="mt-3 rounded-lg border border-dashed border-ink/25 bg-white p-8 text-center">
          <p className="font-display font-semibold">Tidak ada pekerja yang cocok</p>
          <p className="mt-1 text-sm text-ink/60">
            Perluas radius atau ubah filter untuk melihat lebih banyak pekerja tepercaya.
          </p>
        </div>
      )}
    </div>
  );
}
