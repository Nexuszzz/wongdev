"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { mulaiPercakapan } from "@/app/actions";
import StampBadge from "./StampBadge";
import { Button } from "./ui";
import { rupiah } from "@/lib/format";
import { KATEGORI } from "@/lib/wage";

export type WorkerItem = {
  id: string;
  full_name: string;
  verified_status: string;
  location_text: string | null;
  categories: string[];
  rating_avg: number | null;
  entry_count: number;
  jejak?: { agreement_code: string; title: string; date: string; wage: number }[];
};

export default function WorkerSearch({
  workers: initial,
  employerId,
}: {
  workers: WorkerItem[];
  employerId: string;
}) {
  const reduce = useReducedMotion();
  const [q, setQ] = useState("");
  const [kat, setKat] = useState("");
  const [verifSaja, setVerifSaja] = useState(false);
  const [terbuka, setTerbuka] = useState<string | null>(null);

  const hasil = useMemo(
    () =>
      initial.filter(
        (p) =>
          (!kat || p.categories.includes(kat)) &&
          (!verifSaja || p.verified_status === "verified") &&
          (q.trim() === "" ||
            `${p.full_name} ${p.location_text ?? ""}`.toLowerCase().includes(q.toLowerCase()))
      ),
    [initial, q, kat, verifSaja]
  );

  return (
    <div>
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
          className="w-full rounded-lg border border-ink/20 bg-white py-3.5 pl-12 pr-4 text-sm"
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setKat("")}
          className={`rounded-full border px-4 py-1.5 font-mono text-xs ${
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
            className={`rounded-full border px-4 py-1.5 font-mono text-xs ${
              kat === key ? "border-stamp-blue bg-stamp-blue text-white" : "border-ink/20 text-ink/70"
            }`}
          >
            {k.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setVerifSaja((v) => !v)}
          className={`rounded-full border px-4 py-1.5 font-mono text-xs ${
            verifSaja ? "border-stamp-red bg-stamp-red/10 text-stamp-red" : "border-ink/20 text-ink/70"
          }`}
        >
          Terverifikasi saja
        </button>
      </div>

      <p className="mt-5 font-mono text-xs text-ink/50">{hasil.length} pekerja ditemukan</p>

      <motion.ul layout={!reduce} className="mt-3 space-y-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {hasil.map((p) => {
            const inisial = p.full_name
              .split(/\s+/)
              .map((w) => w[0])
              .join("")
              .slice(0, 2)
              .toUpperCase();
            const buka = terbuka === p.id;
            return (
              <motion.li layout={!reduce} key={p.id} className="card-elev overflow-hidden">
                <div className="flex w-full flex-wrap items-center gap-4 p-4">
                  <button
                    type="button"
                    onClick={() => setTerbuka(buka ? null : p.id)}
                    className="flex min-w-0 flex-1 items-center gap-4 text-left"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-ink font-display text-lg font-bold text-paper">
                      {inisial}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-display font-semibold">{p.full_name}</p>
                        {p.verified_status === "verified" && (
                          <span className="rounded-full border border-stamp-red/40 px-2 py-0.5 font-mono text-[10px] text-stamp-red">
                            TERVERIFIKASI
                          </span>
                        )}
                      </div>
                      <p className="font-mono text-xs text-ink/60">
                        {p.entry_count} entri
                        {p.rating_avg != null
                          ? ` · ★ ${String(p.rating_avg).replace(".", ",")}`
                          : ""}
                        {p.location_text ? ` · ${p.location_text}` : ""}
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {p.categories.map((c) => (
                          <span
                            key={c}
                            className="rounded-full border border-ink/15 px-2 py-0.5 font-mono text-[11px] text-ink/60"
                          >
                            {KATEGORI[c]?.label ?? c}
                          </span>
                        ))}
                      </div>
                    </div>
                  </button>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={`/pekerja/profil/${p.id}`}
                      className="rounded-md border border-ink/20 px-3 py-2 text-xs font-medium"
                    >
                      Profil
                    </Link>
                    <form action={mulaiPercakapan}>
                      <input type="hidden" name="employer_id" value={employerId} />
                      <input type="hidden" name="worker_id" value={p.id} />
                      <Button type="submit" className="text-xs">
                        Hubungi
                      </Button>
                    </form>
                  </div>
                </div>
                <AnimatePresence initial={false}>
                  {buka && (
                    <motion.div
                      initial={reduce ? {} : { height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={reduce ? {} : { height: 0, opacity: 0 }}
                      className="overflow-hidden border-t border-dashed border-ink/15 bg-paper/60 px-4 py-3"
                    >
                      {p.jejak && p.jejak.length > 0 ? (
                        <ul className="space-y-2">
                          {p.jejak.map((j) => (
                            <li
                              key={j.agreement_code}
                              className="flex flex-wrap items-center justify-between gap-2 text-sm"
                            >
                              <div>
                                <p className="font-mono text-[11px] text-ink/50">{j.agreement_code}</p>
                                <p className="font-medium">{j.title}</p>
                              </div>
                              <div className="text-right">
                                <p className="font-mono text-upah-gold">{rupiah(j.wage)}</p>
                                <p className="font-mono text-[11px] text-ink/50">{j.date}</p>
                              </div>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-sm text-ink/60">Belum ada entri buku kerja selesai.</p>
                      )}
                      {p.verified_status === "verified" && (
                        <div className="mt-3">
                          <StampBadge label="TERVERIFIKASI" />
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.li>
            );
          })}
        </AnimatePresence>
      </motion.ul>

      {!hasil.length && (
        <div className="mt-4 rounded-lg border border-dashed border-ink/25 bg-white p-8 text-center">
          <p className="font-display font-semibold">Belum ada pekerja</p>
          <p className="mt-1 text-sm text-ink/60">
            Pekerja yang sudah mendaftar dan melengkapi profil akan muncul di sini.
          </p>
        </div>
      )}
    </div>
  );
}
