"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { DEMO_JOBS } from "@/lib/demo";
import { rupiah } from "@/lib/format";
import { KATEGORI } from "@/lib/wage";

// Pencarian kerja live: ketik -> hasil tersaring seketika dengan layout animation.
export default function JobSearch() {
  const reduce = useReducedMotion();
  const [q, setQ] = useState("");
  const [kat, setKat] = useState("");
  const [disimpan, setDisimpan] = useState<string[]>([]);

  const jobs = useMemo(
    () =>
      DEMO_JOBS.filter(
        (j) =>
          (!kat || j.category === kat) &&
          (q.trim() === "" ||
            `${j.title} ${j.employer} ${j.location}`.toLowerCase().includes(q.toLowerCase()))
      ),
    [q, kat]
  );

  const toggleSimpan = (id: string) =>
    setDisimpan((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  return (
    <div>
      {/* Pencarian */}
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
          placeholder="Cari pekerjaan, pemberi kerja, atau lokasi…"
          aria-label="Cari pekerjaan"
          className="w-full rounded-lg border border-ink/20 bg-white py-3.5 pl-12 pr-4 text-sm shadow-[0_1px_0_rgba(28,43,58,0.05)] transition-shadow focus:shadow-[0_0_0_3px_rgba(27,63,115,0.12)]"
        />
      </div>

      {/* Chip kategori */}
      <div className="mt-4 flex flex-wrap gap-2">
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

      {/* Hasil */}
      <p className="mt-5 font-mono text-xs text-ink/50">{jobs.length} lowongan ditemukan</p>
      <motion.ul layout={!reduce} className="mt-3 space-y-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {jobs.map((j) => (
            <motion.li
              layout={!reduce}
              key={j.id}
              initial={reduce ? {} : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? {} : { opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="group flex flex-wrap items-center gap-4 rounded-lg border border-ink/15 bg-white p-4 transition-all duration-150 hover:-translate-y-0.5 hover:border-stamp-blue/40 hover:shadow-[0_4px_16px_rgba(27,63,115,0.08)]"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-ink font-display text-lg font-bold text-paper">
                {j.employer.charAt(0)}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-display font-semibold group-hover:text-stamp-blue">{j.title}</p>
                <p className="mt-0.5 text-sm text-ink/70">
                  {j.employer} · {j.location}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <span className="rounded-full border border-ink/15 px-2 py-0.5 font-mono text-[11px] text-ink/60">
                    {KATEGORI[j.category]?.label ?? j.category}
                  </span>
                  <span className="rounded-full border border-upah-gold/50 px-2 py-0.5 font-mono text-[11px] text-upah-gold">
                    Upah Wajar ✓
                  </span>
                  <span className="font-mono text-[11px] text-ink/40">{j.postedAt}</span>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <p className="whitespace-nowrap font-mono text-lg font-bold text-upah-gold">
                  {rupiah(j.wage)}
                  <span className="text-xs font-normal text-ink/50">/hari</span>
                </p>
                <button
                  type="button"
                  onClick={() => toggleSimpan(j.id)}
                  aria-pressed={disimpan.includes(j.id)}
                  aria-label={disimpan.includes(j.id) ? "Hapus dari simpanan" : "Simpan lowongan"}
                  className={`text-xl transition-transform duration-150 hover:-translate-y-0.5 ${
                    disimpan.includes(j.id) ? "text-upah-gold" : "text-ink/30"
                  }`}
                >
                  {disimpan.includes(j.id) ? "\u2605" : "\u2606"}
                </button>
                <Link
                  href={`/lowongan/${j.id}`}
                  className="press rounded-md bg-stamp-blue px-4 py-2 text-sm font-medium text-white transition-transform duration-150 hover:-translate-y-0.5"
                >
                  Lamar{" "}
                  <span className="inline-block transition-transform duration-150 group-hover:translate-x-0.5">
                    →
                  </span>
                </Link>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>

      {!jobs.length && (
        <div className="mt-3 rounded-lg border border-dashed border-ink/25 bg-white p-8 text-center">
          <p className="font-display font-semibold">Tidak ada yang cocok</p>
          <p className="mt-1 text-sm text-ink/60">
            Ubah kata kunci atau pilih kategori lain untuk melihat lebih banyak lowongan.
          </p>
        </div>
      )}
    </div>
  );
}
