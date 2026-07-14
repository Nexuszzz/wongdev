"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import CountUp from "./CountUp";
import HeroVideo from "./HeroVideo";
import PassbookStack from "./PassbookStack";

const AKTIVITAS = [
  "Ujang baru menyelesaikan pekerjaan di Buahbatu \u2713",
  "Ibu Sari menerbitkan lowongan ART baru di Coblong",
  "Yanti menerima penilaian \u2605\u2605\u2605\u2605\u2605 dari pemberi kerja",
  "Kesepakatan JAG-2026-P3XW8A distempel SAH",
];

function LiveTicker() {
  const reduce = useReducedMotion();
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % AKTIVITAS.length), 3200);
    return () => clearInterval(t);
  }, [reduce]);
  return (
    <div className="mt-6 flex h-5 items-center gap-2 overflow-hidden font-mono text-xs text-ink/50">
      <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-stamp-blue" aria-hidden="true" />
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={idx}
          initial={reduce ? {} : { y: 12, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={reduce ? {} : { y: -12, opacity: 0 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
        >
          {AKTIVITAS[idx]}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

const KATA: { teks: string; sorot?: boolean }[] = [
  { teks: "Kerja" },
  { teks: "Anda" },
  { teks: "nyata." },
  { teks: "Sekarang", sorot: true },
  { teks: "catatannya", sorot: true },
  { teks: "juga.", sorot: true },
];

// Sequence terorkestrasi: heading masuk per kata -> stack masuk -> stempel.
export default function HeroSection() {
  const reduce = useReducedMotion();
  const rise = reduce
    ? {}
    : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 } };

  return (
    <section className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 md:py-24 lg:grid-cols-12 lg:gap-8">
      {/* Kolom kiri — panel video animasi (tampil setelah teks di layar kecil) */}
      <div className="order-2 lg:order-1 lg:col-span-4">
        <HeroVideo />
      </div>

      {/* Kolom tengah — pesan utama */}
      <div className="order-1 lg:order-2 lg:col-span-5">
        <motion.p
          {...rise}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="font-mono text-sm tracking-widest text-stamp-blue"
        >
          BUKU KERJA DIGITAL PEKERJA INFORMAL
        </motion.p>
        <h1 className="mt-4 text-balance font-display text-4xl font-bold leading-[1.08] md:text-6xl lg:text-5xl xl:text-[3.4rem]">
          {KATA.map((k, i) => (
            <motion.span
              key={i}
              initial={reduce ? {} : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.1 + i * 0.07, ease: "easeOut" }}
              className={`mr-[0.25em] inline-block ${k.sorot ? "ink-underline" : ""}`}
            >
              {k.teks}
            </motion.span>
          ))}
        </h1>
        <motion.p
          {...rise}
          transition={{ duration: 0.3, delay: 0.55, ease: "easeOut" }}
          className="mt-5 max-w-xl text-lg text-ink/70"
        >
          Tanpa CV, tanpa kontrak formal — setiap pekerjaan selesai tercatat permanen: upah,
          durasi, dan penilaian. Bukti kerja yang sah, milik Anda selamanya.
        </motion.p>
        <motion.div
          {...rise}
          transition={{ duration: 0.3, delay: 0.65, ease: "easeOut" }}
          className="mt-8 flex flex-wrap gap-3"
        >
          <Link
            href="/daftar"
            className="rounded-md bg-stamp-blue px-6 py-3 font-medium text-white transition-transform duration-150 hover:-translate-y-0.5"
          >
            Mulai Catat Kerja Anda
          </Link>
          <Link
            href="/lowongan"
            className="rounded-md border border-ink/25 px-6 py-3 font-medium transition-transform duration-150 hover:-translate-y-0.5"
          >
            Lihat Lowongan
          </Link>
        </motion.div>
        <motion.dl
          {...rise}
          transition={{ duration: 0.3, delay: 0.75, ease: "easeOut" }}
          className="mt-10 grid grid-cols-3 gap-4 border-t border-dashed border-ink/20 pt-6"
        >
          <div>
            <dt className="font-mono text-xl font-bold text-upah-gold md:text-2xl">
              <CountUp to={12400} suffix="+" />
            </dt>
            <dd className="mt-1 text-xs text-ink/60 md:text-sm">pekerjaan tercatat</dd>
          </div>
          <div>
            <dt className="font-mono text-xl font-bold text-upah-gold md:text-2xl">
              <CountUp to={2.1} decimals={1} prefix="Rp " suffix=" M" />
            </dt>
            <dd className="mt-1 text-xs text-ink/60 md:text-sm">upah tersepakati</dd>
          </div>
          <div>
            <dt className="font-mono text-xl font-bold text-upah-gold md:text-2xl">
              <CountUp to={4.9} decimals={1} suffix="/5" />
            </dt>
            <dd className="mt-1 text-xs text-ink/60 md:text-sm">rata-rata penilaian</dd>
          </div>
        </motion.dl>
        <motion.div {...rise} transition={{ duration: 0.3, delay: 0.85, ease: "easeOut" }}>
          <LiveTicker />
        </motion.div>
      </div>

      {/* Kolom kanan — tumpukan buku kerja */}
      <div className="order-3 lg:col-span-3">
        <PassbookStack />
      </div>
    </section>
  );
}
