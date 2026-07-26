"use client";

import { useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { hapusSimpanan, simpanLowongan } from "@/app/actions";
import { rupiah } from "@/lib/format";
import { KATEGORI } from "@/lib/wage";

export type JobSearchItem = {
  id: string;
  title: string;
  category: string;
  employer_name?: string;
  location_text?: string | null;
  wage_offered: number;
  created_at?: string;
};

export default function JobSearch({
  jobs: initial,
  savedIds = [],
}: {
  jobs: JobSearchItem[];
  savedIds?: string[];
}) {
  const reduce = useReducedMotion();
  const [q, setQ] = useState("");
  const [kat, setKat] = useState("");
  const [disimpan, setDisimpan] = useState<string[]>(savedIds);
  const [pending, startTransition] = useTransition();
  const [err, setErr] = useState("");

  const jobs = useMemo(
    () =>
      initial.filter(
        (j) =>
          (!kat || j.category === kat) &&
          (q.trim() === "" ||
            `${j.title} ${j.employer_name ?? ""} ${j.location_text ?? ""}`
              .toLowerCase()
              .includes(q.toLowerCase()))
      ),
    [initial, q, kat]
  );

  const toggleSimpan = (id: string) => {
    const was = disimpan.includes(id);
    setDisimpan((s) => (was ? s.filter((x) => x !== id) : [...s, id]));
    setErr("");
    startTransition(async () => {
      try {
        if (was) await hapusSimpanan(id);
        else await simpanLowongan(id);
      } catch (e) {
        setDisimpan((s) => (was ? [...s, id] : s.filter((x) => x !== id)));
        setErr((e as Error).message);
      }
    });
  };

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
          placeholder="Cari pekerjaan, pemberi kerja, atau lokasi…"
          aria-label="Cari pekerjaan"
          className="w-full rounded-lg border border-ink/20 bg-white py-3.5 pl-12 pr-4 text-sm shadow-[0_1px_0_rgba(28,43,58,0.05)] transition-shadow focus:shadow-[0_0_0_3px_rgba(27,63,115,0.12)]"
        />
      </div>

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

      <p className="mt-5 font-mono text-xs text-ink/50">
        {jobs.length} lowongan ditemukan{pending ? " · menyimpan…" : ""}
      </p>
      {err && (
        <p className="mt-1 text-xs text-alert" role="alert">
          {err}
        </p>
      )}

      <motion.ul layout={!reduce} className="mt-3 space-y-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {jobs.map((j) => (
            <motion.li
              layout={!reduce}
              key={j.id}
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? {} : { opacity: 0, scale: 0.98 }}
              className="card-elev flex flex-wrap items-center gap-4 p-4"
            >
              <div className="min-w-0 flex-1">
                <Link
                  href={`/lowongan/${j.id}`}
                  className="font-display text-lg font-semibold hover:text-stamp-blue hover:underline"
                >
                  {j.title}
                </Link>
                <p className="mt-0.5 text-sm text-ink/70">
                  {KATEGORI[j.category]?.label ?? j.category}
                  {j.employer_name ? ` · ${j.employer_name}` : ""}
                  {j.location_text ? ` · ${j.location_text}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <p className="font-mono text-lg font-bold text-upah-gold">
                  {rupiah(j.wage_offered)}
                  <span className="text-xs font-normal text-ink/50">/hari</span>
                </p>
                <button
                  type="button"
                  onClick={() => toggleSimpan(j.id)}
                  aria-label={disimpan.includes(j.id) ? "Hapus dari tersimpan" : "Simpan lowongan"}
                  className={`rounded-md border px-2 py-1.5 text-xs ${
                    disimpan.includes(j.id)
                      ? "border-stamp-blue bg-stamp-blue/10 text-stamp-blue"
                      : "border-ink/20 text-ink/50"
                  }`}
                >
                  {disimpan.includes(j.id) ? "★" : "☆"}
                </button>
                <Link
                  href={`/lowongan/${j.id}`}
                  className="rounded-md bg-stamp-blue px-3 py-2 text-sm font-medium text-white"
                >
                  Lihat
                </Link>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>

      {!jobs.length && (
        <div className="mt-4 rounded-lg border border-dashed border-ink/25 bg-white p-8 text-center">
          <p className="font-display font-semibold">Belum ada lowongan yang cocok</p>
          <p className="mt-1 text-sm text-ink/60">
            Coba longgarkan filter, atau cek lagi nanti setelah pemberi kerja memasang lowongan.
          </p>
        </div>
      )}
    </div>
  );
}
