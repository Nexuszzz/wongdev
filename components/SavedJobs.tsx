"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { DEMO_JOBS } from "@/lib/demo";
import { rupiah } from "@/lib/format";
import { KATEGORI } from "@/lib/wage";

// Lowongan tersimpan: hapus simpanan -> kartu keluar dengan animasi.
export default function SavedJobs() {
  const reduce = useReducedMotion();
  const [tersimpan, setTersimpan] = useState(DEMO_JOBS.slice(0, 3));

  return (
    <div>
      <motion.ul layout={!reduce} className="space-y-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {tersimpan.map((j) => (
            <motion.li
              layout={!reduce}
              key={j.id}
              initial={false}
              exit={reduce ? {} : { opacity: 0, x: 24, transition: { duration: 0.2 } }}
              className="card-elev group flex flex-wrap items-center gap-4 p-4"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-ink font-display text-lg font-bold text-paper">
                {j.employer.charAt(0)}
              </div>
              <div className="min-w-0 flex-1">
                <Link
                  href={`/lowongan/${j.id}`}
                  className="font-display font-semibold hover:text-stamp-blue hover:underline"
                >
                  {j.title}
                </Link>
                <p className="mt-0.5 text-sm text-ink/70">
                  {j.employer} · {j.location}
                </p>
                <span className="mt-1.5 inline-block rounded-full border border-ink/15 px-2 py-0.5 font-mono text-[11px] text-ink/60">
                  {KATEGORI[j.category]?.label ?? j.category}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <p className="whitespace-nowrap font-mono text-lg font-bold text-upah-gold">
                  {rupiah(j.wage)}
                  <span className="text-xs font-normal text-ink/50">/hari</span>
                </p>
                <button
                  type="button"
                  aria-label={`Hapus ${j.title} dari simpanan`}
                  onClick={() => setTersimpan((t) => t.filter((x) => x.id !== j.id))}
                  className="text-xl text-upah-gold transition-transform duration-150 hover:-translate-y-0.5"
                >
                  ★
                </button>
                <Link
                  href={`/lowongan/${j.id}`}
                  className="press rounded-md bg-stamp-blue px-4 py-2 text-sm font-medium text-white transition-transform duration-150 hover:-translate-y-0.5"
                >
                  Lamar
                </Link>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>

      {!tersimpan.length && (
        <div className="rounded-lg border border-dashed border-ink/25 bg-white p-10 text-center">
          <p className="font-display text-lg font-semibold">Belum ada simpanan</p>
          <p className="mx-auto mt-1 max-w-sm text-sm text-ink/60">
            Tandai lowongan dengan ☆ saat mencari kerja — simpanannya muncul di sini agar tidak
            hilang.
          </p>
          <Link
            href="/pekerja"
            className="press mt-5 inline-block rounded-md bg-stamp-blue px-5 py-2.5 text-sm font-medium text-white transition-transform duration-150 hover:-translate-y-0.5"
          >
            Cari Lowongan
          </Link>
        </div>
      )}
    </div>
  );
}
