"use client";

import { useRouter } from "next/navigation";

// Tombol kembali cerdas: pakai riwayat browser jika ada, jika tidak ke fallback.
export default function BackButton({
  fallback = "/",
  label = "Kembali",
}: {
  fallback?: string;
  label?: string;
}) {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={() => {
        if (typeof window !== "undefined" && window.history.length > 1) router.back();
        else router.push(fallback);
      }}
      className="group inline-flex items-center gap-2 text-sm font-medium text-ink/60 transition-colors hover:text-stamp-blue"
    >
      <span className="inline-block transition-transform duration-150 group-hover:-translate-x-0.5" aria-hidden="true">
        ←
      </span>
      {label}
    </button>
  );
}
