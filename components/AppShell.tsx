"use client";

import { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";

function Ikon({ d }: { d: string }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

const D = {
  rumah: "M3 10.5 12 3l9 7.5V21h-6v-6h-6v6H3z",
  koper: "M3 8h18v12H3zM8 8V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v3M3 13h18",
  chat: "M4 5h16v11H8l-4 4z",
  buku: "M4 19V5a2 2 0 0 1 2-2h13v14H6a2 2 0 0 0-2 2zm0 0a2 2 0 0 0 2 2h13",
  gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm7-3c0-.4 0-.8-.1-1.2l2-1.5-2-3.5-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.5 2 1.5a7.4 7.4 0 0 0 0 2.4l-2 1.5 2 3.5 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.5-2-1.5c.1-.4.1-.8.1-1.2z",
  plus: "M12 5v14M5 12h14",
};

const NAV: Record<string, { href: string; label: string; d: string }[]> = {
  pekerja: [
    { href: "/pekerja", label: "Beranda", d: D.rumah },
    { href: "/pekerja/lamaran", label: "Lamaran", d: D.koper },
    { href: "/pesan", label: "Pesan", d: D.chat },
    { href: "/kesepakatan/demo?status=selesai", label: "Buku Kerja", d: D.buku },
    { href: "/pengaturan", label: "Pengaturan", d: D.gear },
  ],
  pemberi: [
    { href: "/pemberi", label: "Beranda", d: D.rumah },
    { href: "/lowongan/baru", label: "Pasang Lowongan", d: D.plus },
    { href: "/pesan", label: "Pesan", d: D.chat },
    { href: "/pengaturan", label: "Pengaturan", d: D.gear },
  ],
};

const PROFIL: Record<string, { inisial: string; nama: string; sub: string }> = {
  pekerja: { inisial: "AP", nama: "Andi Pratama", sub: "34 entri · ★ 4,9" },
  pemberi: { inisial: "VD", nama: "Vila Dago Asri", sub: "8 kesepakatan selesai" },
};

// App shell ala produk sungguhan: sidebar persisten di desktop, tab bar di mobile.
export default function AppShell({
  peran,
  children,
}: {
  peran: "pekerja" | "pemberi";
  children: ReactNode;
}) {
  const pathname = usePathname();
  const nav = NAV[peran];
  const profil = PROFIL[peran];
  const aktif = (href: string) => pathname === href.split("?")[0];

  return (
    <div className="flex min-h-screen">
      {/* Sidebar desktop */}
      <aside className="sticky top-0 hidden h-screen w-60 flex-col border-r border-ink/10 bg-white lg:flex">
        <Link
          href="/"
          className="group flex items-center gap-2 px-5 py-5 font-display text-xl font-bold text-stamp-blue"
        >
          <span className="inline-block -rotate-6 border-2 border-stamp-red px-1 font-mono text-xs font-bold text-stamp-red transition-transform duration-150 group-hover:rotate-0">
            JG
          </span>
          JAGA
        </Link>
        <nav className="flex-1 space-y-1 px-3 pt-2" aria-label="Navigasi utama">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className={`relative flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors ${
                aktif(n.href) ? "font-semibold text-stamp-blue" : "text-ink/70 hover:bg-ink/5 hover:text-ink"
              }`}
            >
              {aktif(n.href) && (
                <motion.span
                  layoutId="nav-aktif"
                  transition={{ type: "spring", stiffness: 500, damping: 40 }}
                  className="absolute inset-0 rounded-md bg-stamp-blue/10"
                />
              )}
              <span className="relative">
                <Ikon d={n.d} />
              </span>
              <span className="relative">{n.label}</span>
            </Link>
          ))}
        </nav>
        <div className="border-t border-ink/10 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-stamp-blue font-display text-sm font-bold text-white">
              {profil.inisial}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-sm font-semibold">{profil.nama}</p>
              <p className="truncate font-mono text-[11px] text-ink/50">{profil.sub}</p>
            </div>
          </div>
          <Link href="/" className="nav-link mt-3 inline-block text-xs text-ink/50">
            Keluar
          </Link>
        </div>
      </aside>

      {/* Konten */}
      <div className="min-w-0 flex-1">
        {/* Top bar mobile */}
        <div className="sticky top-0 z-40 flex items-center justify-between border-b border-ink/10 bg-paper/85 px-4 py-3 backdrop-blur lg:hidden">
          <Link href="/" className="flex items-center gap-2 font-display text-lg font-bold text-stamp-blue">
            <span className="inline-block -rotate-6 border-2 border-stamp-red px-1 font-mono text-[10px] font-bold text-stamp-red">
              JG
            </span>
            JAGA
          </Link>
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-stamp-blue font-display text-xs font-bold text-white">
            {profil.inisial}
          </div>
        </div>

        <main className="pb-20 lg:pb-0">{children}</main>
      </div>

      {/* Tab bar mobile */}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t border-ink/10 bg-white/95 py-2 backdrop-blur lg:hidden"
        aria-label="Navigasi bawah"
      >
        {nav.slice(0, 4).map((n) => (
          <Link
            key={n.href}
            href={n.href}
            className={`flex flex-col items-center gap-0.5 px-3 py-1 text-[10px] ${
              aktif(n.href) ? "font-semibold text-stamp-blue" : "text-ink/50"
            }`}
          >
            <Ikon d={n.d} />
            {n.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
