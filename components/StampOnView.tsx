"use client";

import { motion, useReducedMotion } from "framer-motion";

// Cap menghentak (stamp-press) saat elemen masuk viewport.
export default function StampOnView({
  label,
  className = "",
}: {
  label: string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      initial={reduce ? { opacity: 1, rotate: -6 } : { scale: 1.4, rotate: -8, opacity: 0 }}
      whileInView={{ scale: 1, rotate: -6, opacity: 1 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.15, ease: [0.34, 1.56, 0.64, 1] }}
      className={`stamp inline-block select-none whitespace-nowrap border-[3px] border-double px-3 py-1 font-display text-xs font-bold tracking-widest ${className}`}
    >
      {label}
    </motion.span>
  );
}
