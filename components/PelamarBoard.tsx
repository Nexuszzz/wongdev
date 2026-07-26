"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { terimaLamaran, tolakLamaran } from "@/app/actions";
import StampBadge from "./StampBadge";
import { Button, Input } from "./ui";
import { rupiah } from "@/lib/format";

export type PelamarItem = {
  id: string;
  job_id: string;
  worker_id: string;
  status: string;
  worker_name?: string;
  worker_verified?: string;
  job_title?: string;
  wage_offered?: number;
  agreement_id?: string | null;
  agreement_code?: string | null;
};

export default function PelamarBoard({ pelamar }: { pelamar: PelamarItem[] }) {
  const reduce = useReducedMotion();
  const [lokal, setLokal] = useState(pelamar);

  if (!lokal.length) {
    return (
      <div className="rounded-lg border border-dashed border-ink/25 bg-white p-8 text-center">
        <p className="font-display font-semibold">Belum ada pelamar</p>
        <p className="mt-1 text-sm text-ink/60">
          Pasang lowongan agar pekerja bisa melamar. Pelamar baru akan muncul di sini.
        </p>
        <Link href="/lowongan/baru" className="mt-4 inline-block font-mono text-sm text-stamp-blue hover:underline">
          + Pasang Lowongan
        </Link>
      </div>
    );
  }

  return (
    <div>
      <motion.ul layout={!reduce} className="space-y-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {lokal.map((p) => {
            const agreed = p.status === "agreed" || p.status === "completed" || !!p.agreement_id;
            const rejected = p.status === "rejected";
            if (rejected) return null;
            const nama = p.worker_name ?? "Pekerja";
            const inisial = nama
              .split(/\s+/)
              .map((w) => w[0])
              .join("")
              .slice(0, 2)
              .toUpperCase();

            return (
              <motion.li
                layout={!reduce}
                key={p.id}
                exit={reduce ? {} : { opacity: 0, x: 24, transition: { duration: 0.2 } }}
                className="flex flex-wrap items-center gap-4 rounded-lg border border-ink/15 bg-white p-4 transition-shadow hover:shadow-[0_4px_16px_rgba(27,63,115,0.08)]"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-md bg-ink font-display text-lg font-bold text-paper">
                  {inisial}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-display font-semibold">{nama}</p>
                  <p className="mt-1 truncate text-sm text-ink/70">
                    Melamar: {p.job_title ?? "Lowongan"}
                  </p>
                  {p.wage_offered != null && (
                    <p className="mt-0.5 font-mono text-xs text-upah-gold">
                      Upah lowongan {rupiah(p.wage_offered)}/hari
                    </p>
                  )}
                </div>
                {agreed ? (
                  <div className="flex flex-col items-end gap-2">
                    <StampBadge label="DISEPAKATI" />
                    {p.agreement_id && (
                      <Link
                        href={`/kesepakatan/${p.agreement_id}?peran=pemberi`}
                        className="font-mono text-xs text-stamp-blue hover:underline"
                      >
                        Lihat kesepakatan →
                      </Link>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col gap-2 sm:items-end">
                    <form action={terimaLamaran} className="flex flex-wrap items-center gap-2">
                      <input type="hidden" name="application_id" value={p.id} />
                      <input type="hidden" name="job_id" value={p.job_id} />
                      <Input
                        name="agreed_wage"
                        type="number"
                        min={0}
                        step={5000}
                        defaultValue={p.wage_offered ?? ""}
                        placeholder="Upah disepakati"
                        className="w-36"
                        required
                      />
                      <Button type="submit">Terima</Button>
                    </form>
                    <form
                      action={tolakLamaran}
                      onSubmit={() => setLokal((list) => list.filter((x) => x.id !== p.id))}
                    >
                      <input type="hidden" name="application_id" value={p.id} />
                      <input type="hidden" name="job_id" value={p.job_id} />
                      <Button type="submit" variant="outline">
                        Tolak
                      </Button>
                    </form>
                  </div>
                )}
              </motion.li>
            );
          })}
        </AnimatePresence>
      </motion.ul>
    </div>
  );
}
