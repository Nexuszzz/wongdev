"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import StampBadge from "./StampBadge";
import { Button } from "./ui";

const PELAMAR = [
  { id: "p1", nama: "Andi Pratama", inisial: "AP", skill: ["Tukang Kebun", "Buruh Angkut"], entri: 34, rating: "4,9", job: "Rapikan taman + pangkas pohon" },
  { id: "p2", nama: "Ujang Supriadi", inisial: "US", skill: ["Buruh Angkut"], entri: 51, rating: "4,8", job: "Angkut barang pindahan kontrakan" },
  { id: "p3", nama: "Yanti Rahayu", inisial: "YR", skill: ["Asisten Rumah Tangga"], entri: 34, rating: "5,0", job: "Bersih-bersih rumah 2 lantai" },
];

// Papan pelamar interaktif: Terima -> stempel DISEPAKATI menghentak live;
// Tolak -> kartu keluar dengan animasi.
export default function PelamarBoard() {
  const reduce = useReducedMotion();
  const [status, setStatus] = useState<Record<string, "terima" | "tolak">>({});
  const tampil = PELAMAR.filter((p) => status[p.id] !== "tolak");

  return (
    <div>
      <motion.ul layout={!reduce} className="space-y-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {tampil.map((p) => (
            <motion.li
              layout={!reduce}
              key={p.id}
              initial={false}
              exit={reduce ? {} : { opacity: 0, x: 24, transition: { duration: 0.2 } }}
              className="flex flex-wrap items-center gap-4 rounded-lg border border-ink/15 bg-white p-4 transition-shadow hover:shadow-[0_4px_16px_rgba(27,63,115,0.08)]"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-ink font-display text-lg font-bold text-paper">
                {p.inisial}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-display font-semibold">{p.nama}</p>
                <p className="font-mono text-xs text-ink/60">
                  {p.entri} entri buku kerja · ★ {p.rating}
                </p>
                <p className="mt-1 truncate text-sm text-ink/70">Melamar: {p.job}</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {p.skill.map((s) => (
                    <span
                      key={s}
                      className="rounded-full border border-ink/15 px-2 py-0.5 font-mono text-[11px] text-ink/60"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
              {status[p.id] === "terima" ? (
                <div className="flex flex-col items-end gap-2">
                  <StampBadge label="DISEPAKATI" />
                  <Link
                    href="/kesepakatan/demo?peran=pemberi"
                    className="font-mono text-xs text-stamp-blue hover:underline"
                  >
                    Lihat kesepakatan →
                  </Link>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Button
                    type="button"
                    onClick={() => setStatus((s) => ({ ...s, [p.id]: "terima" }))}
                  >
                    Terima
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setStatus((s) => ({ ...s, [p.id]: "tolak" }))}
                  >
                    Tolak
                  </Button>
                </div>
              )}
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
      {!tampil.length && (
        <div className="rounded-lg border border-dashed border-ink/25 bg-white p-8 text-center">
          <p className="font-display font-semibold">Semua pelamar sudah diproses</p>
          <p className="mt-1 text-sm text-ink/60">
            Pasang lowongan baru untuk menerima lebih banyak pelamar.
          </p>
        </div>
      )}
    </div>
  );
}
