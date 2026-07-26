"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { rupiah } from "@/lib/format";

const LANGKAH = ["Dilamar", "Dihubungi", "Disepakati", "Selesai"];

export type LamaranItem = {
  id: string;
  job_id: string;
  status: string;
  job_title?: string;
  employer_name?: string;
  wage_offered?: number;
  agreement_id?: string | null;
  agreement_status?: string | null;
  created_at?: string;
};

function statusToStep(status: string, agreementStatus?: string | null) {
  if (status === "completed" || agreementStatus === "completed") return 4;
  if (status === "agreed" || agreementStatus === "ongoing") return 3;
  if (status === "contacted") return 2;
  if (status === "rejected") return 1;
  return 1; // applied
}

function Stepper({ step }: { step: number }) {
  const reduce = useReducedMotion();
  return (
    <div>
      <div className="relative flex items-center justify-between">
        <span className="absolute left-2 right-2 top-1/2 h-0.5 -translate-y-1/2 bg-ink/10" />
        <motion.span
          className="absolute left-2 top-1/2 h-0.5 -translate-y-1/2 bg-stamp-blue"
          initial={reduce ? { width: `${((step - 1) / 3) * 96}%` } : { width: "0%" }}
          whileInView={{ width: `${((step - 1) / 3) * 96}%` }}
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
              i < step ? "border-stamp-blue bg-stamp-blue" : "border-ink/20 bg-white"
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
            className={`font-mono text-[10px] ${i < step ? "font-bold text-stamp-blue" : "text-ink/40"}`}
          >
            {l}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function LamaranBoard({ lamaran }: { lamaran: LamaranItem[] }) {
  const reduce = useReducedMotion();
  const [tab, setTab] = useState("semua");

  const withStep = lamaran.map((d) => ({
    ...d,
    step: statusToStep(d.status, d.agreement_status),
  }));

  const tampil = withStep.filter(
    (d) => tab === "semua" || (tab === "selesai" ? d.step === 4 : d.step < 4 && d.status !== "rejected")
  );

  if (!lamaran.length) {
    return (
      <div className="rounded-lg border border-dashed border-ink/25 bg-white p-8 text-center">
        <p className="font-display font-semibold">Belum ada lamaran</p>
        <p className="mt-1 text-sm text-ink/60">Cari lowongan dan lamar — statusnya akan muncul di sini.</p>
        <Link href="/pekerja" className="mt-4 inline-block font-mono text-sm text-stamp-blue hover:underline">
          Cari lowongan →
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="flex gap-2">
        {[
          { id: "semua", label: "Semua" },
          { id: "aktif", label: "Aktif" },
          { id: "selesai", label: "Selesai" },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-full border px-4 py-1.5 font-mono text-xs ${
              tab === t.id ? "border-stamp-blue bg-stamp-blue text-white" : "border-ink/20 text-ink/70"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <motion.ul layout={!reduce} className="mt-4 space-y-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {tampil.map((d) => (
            <motion.li key={d.id} layout={!reduce} className="card-elev p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <Link
                    href={d.agreement_id ? `/kesepakatan/${d.agreement_id}` : `/lowongan/${d.job_id}`}
                    className="font-display font-semibold hover:text-stamp-blue hover:underline"
                  >
                    {d.job_title ?? "Lowongan"}
                  </Link>
                  <p className="text-sm text-ink/60">{d.employer_name ?? "Pemberi kerja"}</p>
                  {d.wage_offered != null && (
                    <p className="mt-1 font-mono text-sm text-upah-gold">{rupiah(d.wage_offered)}/hari</p>
                  )}
                </div>
                {d.status === "rejected" && (
                  <span className="rounded-full border border-alert/40 px-2 py-0.5 font-mono text-[11px] text-alert">
                    Ditolak
                  </span>
                )}
              </div>
              <div className="mt-4">
                <Stepper step={d.step} />
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
      {!tampil.length && (
        <p className="mt-6 text-center text-sm text-ink/60">Tidak ada lamaran di tab ini.</p>
      )}
    </div>
  );
}
