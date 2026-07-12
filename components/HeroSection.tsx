"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import StampBadge from "./StampBadge";

// Satu-satunya sequence terorkestrasi: heading settle-in (fade + rise sederhana)
// diikuti stamp-press pada mini-passbook. Semua motion lain tenang dan cepat.
export default function HeroSection() {
  const reduce = useReducedMotion();
  const rise = reduce
    ? {}
    : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 } };

  return (
    <section className="mx-auto max-w-5xl px-4 py-16 md:py-24">
      <motion.h1
        {...rise}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="max-w-2xl font-display text-4xl font-bold leading-[1.1] md:text-5xl"
      >
        Kerja Anda nyata. Sekarang catatannya juga.
      </motion.h1>
      <motion.p
        {...rise}
        transition={{ duration: 0.3, delay: 0.15, ease: "easeOut" }}
        className="mt-4 max-w-xl text-lg text-ink/70"
      >
        JAGA mencatat setiap pekerjaan informal — upah, durasi, dan penilaian — sebagai
        buku kerja yang sah dan permanen. Tanpa CV, tanpa kontrak formal, jejak kerja Anda
        tetap terbukti.
      </motion.p>
      <motion.div
        {...rise}
        transition={{ duration: 0.3, delay: 0.25, ease: "easeOut" }}
        className="mt-8 flex flex-wrap gap-3"
      >
        <Link
          href="/daftar"
          className="rounded-md bg-stamp-blue px-5 py-3 font-medium text-white transition-transform duration-150 hover:-translate-y-0.5"
        >
          Mulai Catat Kerja Anda
        </Link>
        <Link
          href="/lowongan"
          className="rounded-md border border-ink/25 px-5 py-3 font-medium transition-transform duration-150 hover:-translate-y-0.5"
        >
          Lihat Lowongan
        </Link>
      </motion.div>

      {/* Mini-passbook preview — momen stamp-press */}
      <div className="serrated-left relative mt-14 flex max-w-xl flex-wrap items-center gap-x-4 gap-y-2 rounded-r-lg border border-ink/15 bg-white py-4 pl-8 pr-4">
        <div className="min-w-0 flex-1">
          <p className="font-mono text-xs text-ink/60">JAG-2026-K7M2QD · 12 Jul 2026</p>
          <p className="font-display font-semibold">Perbaikan atap — 2 hari</p>
          <p className="text-sm text-ink/70">Ibu Sari, Kec. Coblong</p>
        </div>
        <p className="whitespace-nowrap font-mono text-lg font-bold text-upah-gold">Rp 300.000</p>
        <StampBadge label="SELESAI · SAH" delay={reduce ? 0 : 0.9} />
      </div>
    </section>
  );
}
