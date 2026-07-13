"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const LANGKAH = ["Dilamar", "Dihubungi", "Disepakati", "Selesai"];

const DATA = [
  { id: "l1", title: "Rapikan taman + pangkas pohon", employer: "Vila Dago Asri", wage: "Rp 110.000/hari", tanggal: "12 Jul 2026", step: 3, jobId: "4" },
  { id: "l2", title: "Servis motor matic + ganti oli", employer: "Bengkel Pak Dedi", wage: "Rp 150.000/hari", tanggal: "11 Jul 2026", step: 1, jobId: "2" },
  { id: "l3", title: "Antar paket area kota, 30 titik", employer: "Toko Berkah Jaya", wage: "Rp 125.000/hari", tanggal: "10 Jul 2026", step: 2, jobId: "5" },
  { id: "l4", title: "Perbaikan atap — 2 hari", employer: "Ibu Sari", wage: "Rp 150.000/hari", tanggal: "05 Jul 2026", step: 4, jobId: "1" },
];

const TAB = [
  { id: "semua", label: "Semua" },
  { id: "aktif", label: "Aktif" },
  { id: "selesai", label: "Selesai" },
];

function Stepper({ step }: { step: number }) {
  const reduce = useReducedMotion();
  return (
    <div>
      <div className="relative flex items-center justify-between">
        {/* Garis dasar + garis progres */}
        <span className="absolute left-2 right-2 top-1/2 h-0.5 -translate-y-1/2 bg-ink/10" />
        <motion.span
          className="absolute left-2 top-1/2 h-0.5 -translate-y-1/2 bg-stamp-blue"
          initial={reduce ? { width: `${((step - 1) / 3) * 100}%` } : { width: 0 }}
          whileInView={{ width: `calc(${((step - 1) / 3) * 100}% - ${step === 4 ? 16 : 0}px)` }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, ease: "easeOut", delay: 0.15 }}
        />
        {LANGKAH.map((l, i) => (
          <motion.span
            key={l}
            initial={reduce ? {} : { scale: 0.6, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.2, delay: 0.1 + i * 0.12, ease: [0.34, 1.56, 0.64, 1] }}
            className={`relative z-10 flex h-4 w-4 items-center justify-center rounded-full border-2 ${
              i < step
                ? "border-stamp-blue bg-stamp-blue"
                : "border-ink/20 bg-white"
            }`}
          >
            {i < step && (
              <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 13l4 4L19 7" />
              </svg>
            )}
          </motion.span>
        ))}
      </div>
      <div className="mt-1.5 flex justify-between">
        {LANGKAH.map((l, i) => (
          <span
            key={l}
            className={`font-mono text-[10px] ${
              i < step ? "font-bold text-stamp-blue" : "text-ink/40"
            }`}
          >
            {l}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function LamaranBoard() {
  const reduce = useReducedMotion();
  const [tab, setTab] = useState("semua");
  const tampil = DATA.filter(
    (d) => tab === "semua" || (tab === "selesai" ? d.step === 4 : d.step < 4)
  );

  return (
    <div>
      {/* Tab */}
      <div className="flex gap-1 rounded-md border border-ink/15 bg-white p-1" role="tablist">
        {TAB.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`relative flex-1 rounded px-4 py-2 text-sm font-medium transition-colors ${
              tab === t.id ? "text-white" : "text-ink/60 hover:text-ink"
            }`}
          >
            {tab === t.id && (
              <motion.span
                layoutId="lamaran-tab"
                transition={{ type: "spring", stiffness: 500, damping: 40 }}
                className="absolute inset-0 rounded bg-stamp-blue"
              />
            )}
            <span className="relative">{t.label}</span>
          </button>
        ))}
      </div>

      {/* Kartu lamaran */}
      <motion.ul layout={!reduce} className="mt-5 space-y-4">
        <AnimatePresence mode="popLayout" initial={false}>
          {tampil.map((d) => (
            <motion.li
              layout={!reduce}
              key={d.id}
              initial={reduce ? {} : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? {} : { opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="card-elev p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <Link
                    href={d.step >= 3 ? "/kesepakatan/demo" : `/lowongan/${d.jobId}`}
                    className="font-display font-semibold hover:text-stamp-blue hover:underline"
                  >
                    {d.title}
                  </Link>
                  <p className="mt-0.5 text-sm text-ink/70">
                    {d.employer} · melamar {d.tanggal}
                  </p>
                </div>
                <p className="font-mono text-sm font-bold text-upah-gold">{d.wage}</p>
              </div>
              <div className="mt-5">
                <Stepper step={d.step} />
              </div>
              {d.step >= 3 && (
                <Link
                  href={`/kesepakatan/demo${d.step === 4 ? "?status=selesai" : ""}`}
                  className="nav-link mt-4 inline-block font-mono text-xs text-stamp-blue"
                >
                  Lihat kesepakatan →
                </Link>
              )}
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>

      {!tampil.length && (
        <div className="mt-5 rounded-lg border border-dashed border-ink/25 bg-white p-8 text-center">
          <p className="font-display font-semibold">Belum ada lamaran di sini</p>
          <p className="mt-1 text-sm text-ink/60">
            Buka beranda dan lamar lowongan yang cocok dengan keahlian Anda.
          </p>
        </div>
      )}
    </div>
  );
}
