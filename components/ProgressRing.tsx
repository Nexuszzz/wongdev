"use client";

import { motion, useReducedMotion } from "framer-motion";

// Ring kelengkapan profil — terisi dengan animasi saat terlihat.
export default function ProgressRing({
  value,
  size = 72,
}: {
  value: number;
  size?: number;
}) {
  const reduce = useReducedMotion();
  const stroke = 6;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const target = c * (1 - value / 100);

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={stroke}
          className="fill-none stroke-ink/10"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={stroke}
          strokeLinecap="round"
          className="fill-none stroke-stamp-blue"
          strokeDasharray={c}
          initial={{ strokeDashoffset: reduce ? target : c }}
          whileInView={{ strokeDashoffset: target }}
          viewport={{ once: true }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
        />
      </svg>
      <span className="absolute inset-0 flex items-center justify-center font-mono text-sm font-bold text-stamp-blue">
        {value}%
      </span>
    </div>
  );
}
