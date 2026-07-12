"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import PassbookStack from "./PassbookStack";

// Sequence terorkestrasi satu-satunya: heading settle-in -> stack masuk -> stempel.
export default function HeroSection() {
  const reduce = useReducedMotion();
  const rise = reduce
    ? {}
    : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 } };

  return (
    <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 md:grid-cols-2 md:py-24">
      <div>
        <motion.p
          {...rise}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="font-mono text-sm tracking-widest text-stamp-blue"
        >
          BUKU KERJA DIGITAL PEKERJA INFORMAL
        </motion.p>
        <motion.h1
          {...rise}
          transition={{ duration: 0.3, delay: 0.1, ease: "easeOut" }}
          className="mt-4 font-display text-4xl font-bold leading-[1.08] md:text-6xl"
        >
          Kerja Anda nyata. <span className="ink-underline">Sekarang catatannya juga.</span>
        </motion.h1>
        <motion.p
          {...rise}
          transition={{ duration: 0.3, delay: 0.2, ease: "easeOut" }}
          className="mt-5 max-w-xl text-lg text-ink/70"
        >
          Tanpa CV, tanpa kontrak formal — setiap pekerjaan selesai tercatat permanen: upah,
          durasi, dan penilaian. Bukti kerja yang sah, milik Anda selamanya.
        </motion.p>
        <motion.div
          {...rise}
          transition={{ duration: 0.3, delay: 0.3, ease: "easeOut" }}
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
          transition={{ duration: 0.3, delay: 0.4, ease: "easeOut" }}
          className="mt-10 grid grid-cols-3 gap-4 border-t border-dashed border-ink/20 pt-6"
        >
          {[
            ["12.400+", "pekerjaan tercatat"],
            ["Rp 2,1 M", "upah tersepakati"],
            ["4,9/5", "rata-rata penilaian"],
          ].map(([nilai, label]) => (
            <div key={label}>
              <dt className="font-mono text-xl font-bold text-upah-gold md:text-2xl">{nilai}</dt>
              <dd className="mt-1 text-xs text-ink/60 md:text-sm">{label}</dd>
            </div>
          ))}
        </motion.dl>
      </div>

      <PassbookStack />
    </section>
  );
}
