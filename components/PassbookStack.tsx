"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import StampBadge from "./StampBadge";
import { DEMO_ENTRIES } from "@/lib/demo";

// Visual hero: tumpukan entri buku kerja — masuk berurutan, distempel satu per satu,
// mengambang halus, dan miring 3D mengikuti kursor.
export default function PassbookStack() {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(my, [0, 1], [4, -4]), { stiffness: 150, damping: 20 });
  const rotateY = useSpring(useTransform(mx, [0, 1], [-4, 4]), { stiffness: 150, damping: 20 });

  return (
    <motion.div
      className="relative mx-auto w-full max-w-md"
      style={{ perspective: 900 }}
      animate={reduce ? {} : { y: [0, -6, 0] }}
      transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 2.2 }}
      onMouseMove={
        reduce
          ? undefined
          : (e) => {
              const r = e.currentTarget.getBoundingClientRect();
              mx.set((e.clientX - r.left) / r.width);
              my.set((e.clientY - r.top) / r.height);
            }
      }
      onMouseLeave={
        reduce
          ? undefined
          : () => {
              mx.set(0.5);
              my.set(0.5);
            }
      }
    >
      <motion.div style={reduce ? {} : { rotateX, rotateY, transformStyle: "preserve-3d" }}>
        {DEMO_ENTRIES.map((e, i) => (
          <motion.div
            key={e.code}
            initial={reduce ? {} : { opacity: 0, y: 12, rotate: 0 }}
            animate={{
              opacity: 1,
              y: 0,
              rotate: i === 1 ? 0.6 : i === 2 ? -0.5 : 0,
            }}
            whileHover={reduce ? {} : { y: -3, rotate: 0, scale: 1.01 }}
            transition={{ duration: 0.3, delay: 0.3 + i * 0.15, ease: "easeOut" }}
            className="serrated-left ledger-lines relative mb-3 flex items-center gap-3 rounded-r-lg border border-ink/15 bg-white py-4 pl-8 pr-4 shadow-[0_1px_0_rgba(28,43,58,0.06)]"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate font-mono text-xs text-ink/60">
                {e.code} · {e.date}
              </p>
              <p className="truncate font-display font-semibold">{e.title}</p>
              <p className="truncate text-sm text-ink/70">{e.party}</p>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1.5">
              <p className="whitespace-nowrap font-mono text-base font-bold text-upah-gold sm:text-lg">
                {e.wage}
              </p>
              <StampBadge label="SELESAI · SAH" delay={reduce ? 0 : 1 + i * 0.35} />
            </div>
          </motion.div>
        ))}
        <p className="mt-2 text-center font-mono text-xs text-ink/50">
          Buku Kerja · 3 dari 34 entri
        </p>
      </motion.div>
    </motion.div>
  );
}
