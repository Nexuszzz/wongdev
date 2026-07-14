"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

// Panel video animasi hero — dibingkai seperti lembar arsip resmi:
// bingkai kertas, strip label mono, dan cap kecil \"SAH\" di bawah.
// Jika file video belum ada, tampil fallback ilustrasi agar layout tetap utuh.
export default function HeroVideo() {
  const reduce = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(true);
  const [gagal, setGagal] = useState(false);

  // Hormati preferensi reduced-motion: jangan putar otomatis.
  useEffect(() => {
    const v = videoRef.current;
    if (reduce && v) {
      v.pause();
      setPlaying(false);
    }
  }, [reduce]);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play();
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  return (
    <motion.div
      initial={reduce ? {} : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.25, ease: "easeOut" }}
      className="mx-auto w-full max-w-md overflow-hidden rounded-lg border border-ink/15 bg-white shadow-[0_2px_14px_rgba(28,43,58,0.10)]"
    >
      <div className="relative aspect-video lg:aspect-[4/5]">
        {gagal ? (
          <div className="tint-featured absolute inset-0 flex flex-col items-center justify-center gap-3 p-6 text-center">
            <span className="inline-block -rotate-6 border-[3px] border-double border-stamp-red px-3 py-1 font-display text-xs font-bold tracking-widest text-stamp-red">
              BUKU KERJA
            </span>
            <p className="max-w-[220px] font-mono text-xs text-ink/60">
              Setiap pekerjaan selesai tercatat permanen — upah, durasi, dan penilaian.
            </p>
          </div>
        ) : (
          <>
            <video
              ref={videoRef}
              src="/videos/hero-animation.mp4"
              autoPlay={!reduce}
              muted
              loop
              playsInline
              preload="metadata"
              onError={() => setGagal(true)}
              className="absolute inset-0 h-full w-full object-cover"
              aria-label="Animasi buku kerja digital: tumpukan buku kerja berstempel selesai dikelilingi para pekerja"
            />
            <button
              type="button"
              onClick={togglePlay}
              aria-label={playing ? "Jeda animasi" : "Putar animasi"}
              className="absolute bottom-3 right-3 flex h-9 w-9 items-center justify-center rounded-full bg-ink/60 text-white backdrop-blur-sm transition-colors hover:bg-ink/80 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            >
              {playing ? (
                <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
                  <rect x="1.5" y="1" width="3" height="10" rx="0.8" />
                  <rect x="7.5" y="1" width="3" height="10" rx="0.8" />
                </svg>
              ) : (
                <svg width="12" height="12" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
                  <path d="M2.5 1.3a.8.8 0 0 1 1.2-.7l7 4.7a.8.8 0 0 1 0 1.4l-7 4.7a.8.8 0 0 1-1.2-.7V1.3Z" />
                </svg>
              )}
            </button>
          </>
        )}
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-dashed border-ink/20 bg-white px-4 py-2.5">
        <p className="truncate font-mono text-xs text-ink/60">BUKU KERJA · SETIAP KERJA TERCATAT</p>
        <span className="shrink-0 rotate-[-2deg] rounded border border-stamp-red px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-stamp-red">
          SAH
        </span>
      </div>
    </motion.div>
  );
}
