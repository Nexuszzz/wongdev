"use client";

import { motion, useReducedMotion } from "framer-motion";

// Satu-satunya animasi \"berani\" di seluruh aplikasi: gerakan tekan stempel.
// scale 1.4 -> 1.0 + rotasi, 150ms easeOutBack — bukan fade lambat.
export default function StampBadge({
  label = "TERVERIFIKASI",
  delay = 0,
}: {
  label?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <>
      <svg width="0" height="0" aria-hidden="true" className="absolute">
        <filter id="stamp-noise">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="1.6" />
        </filter>
      </svg>
      <motion.span
        initial={reduce ? { opacity: 1, rotate: -6 } : { scale: 1.4, rotate: -8, opacity: 0 }}
        animate={{ scale: 1, rotate: -6, opacity: 1 }}
        whileHover={reduce ? {} : { rotate: -3, scale: 1.05 }}
        transition={{ duration: 0.15, ease: [0.34, 1.56, 0.64, 1], delay }}
        className="stamp inline-block select-none whitespace-nowrap border-[3px] border-double border-stamp-red px-3 py-1 font-display text-xs font-bold tracking-widest text-stamp-red"
      >
        {label}
      </motion.span>
    </>
  );
}
