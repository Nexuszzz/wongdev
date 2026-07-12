"use client";

import { motion, useReducedMotion } from "framer-motion";
import StampBadge from "./StampBadge";
import { DEMO_ENTRIES } from "@/lib/demo";

// Visual hero: tumpukan entri buku kerja, distempel berurutan.
// Ini bagian dari SATU sequence terorkestrasi di halaman.
export default function PassbookStack() {
  const reduce = useReducedMotion();
  return (
    <div className="relative mx-auto w-full max-w-md">
      {DEMO_ENTRIES.map((e, i) => (
        <motion.div
          key={e.code}
          initial={reduce ? {} : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 + i * 0.15, ease: "easeOut" }}
          className="serrated-left relative mb-3 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-r-lg border border-ink/15 bg-white py-4 pl-8 pr-4 shadow-[0_1px_0_rgba(28,43,58,0.06)]"
          style={{ rotate: i === 1 ? "0.6deg" : i === 2 ? "-0.5deg" : "0deg" }}
        >
          <div className="min-w-0 flex-1">
            <p className="font-mono text-xs text-ink/60">
              {e.code} · {e.date}
            </p>
            <p className="font-display font-semibold">{e.title}</p>
            <p className="text-sm text-ink/70">{e.party}</p>
          </div>
          <p className="whitespace-nowrap font-mono text-lg font-bold text-upah-gold">{e.wage}</p>
          <StampBadge label="SELESAI · SAH" delay={reduce ? 0 : 1 + i * 0.35} />
        </motion.div>
      ))}
      <p className="mt-2 text-center font-mono text-xs text-ink/50">
        Buku Kerja · 3 dari 34 entri
      </p>
    </div>
  );
}
