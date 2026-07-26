"use client";

import { ReactNode, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { signOut } from "@/app/actions";
import NotificationBell from "./NotificationBell";
import ThemeToggle from "./ThemeToggle";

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
  bookmark: "M6 3h12v18l-6-4-6 4z",
  gear: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm7-3c0-.4 0-.8-.1-1.2l2-1.5-2-3.5-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.5 2 1.5a7.4 7.4 0 0 0 0 2.4l-2 1.5 2 3.5 2.4-1a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.5-2-1.5c.1-.4.1-.8.1-1.2z",
  plus: "M12 5v14M5 12h14",
  tanya: "M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3m.1 4h.01M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z",
  keluar: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4m7 14 5-5-5-5m5 5H9",
  orang: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zm13 10v-2a4 4 0 0 0-3-3.87M15 3.13a4 4 0 0 1 0 7.75",
};

const NAV: Record<string, { href: string; label: string; d: string }[]> = {
  pekerja: [
    { href: "/pekerja", label: "Beranda", d: D.rumah },
    { href: "/pekerja/lamaran", label: "Lamaran", d: D.koper },
    { href: "/pesan", label: "Pesan", d: D.chat },
    { href: "/pekerja/buku-kerja", label: "Buku Kerja", d: D.buku },
    { href: "/pekerja/tersimpan", label: "Tersimpan", d: D.bookmark },
  ],
  pemberi: [
    { href: "/pemberi", label: "Beranda", d: D.rumah },
    { href: "/pemberi/cari", label: "Cari Pekerja", d: D.orang },
    { href: "/lowongan/baru", label: "Pasang Lowongan", d: D.plus },
    { href: "/pesan?peran=pemberi", label: "Pesan", d: D.chat },
  ],
};

const PROFIL_DEFAULT: Record<string, { inisial: string; nama: string; sub: string }> = {
  pekerja: { inisial: "?", nama: "Pekerja", sub: "Profil JAGA" },
  pemberi: { inisial: "?", nama: "Pemberi Kerja", sub: "Profil JAGA" },
};

function ProfileMenu({
  profil,
  peran,
}: {
  profil: { inisial: string; nama: string; sub: string };
  peran: string;
}) {
  const reduce = useReducedMotion();
  const [buka, setBuka] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!buka) return;
    const klikLuar = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setBuka(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setBuka(false);
    };
    document.addEventListener("mousedown", klikLuar);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", klikLuar);
      document.removeEventListener("keydown", esc);
    };
  }, [buka]);

  return (
    <div className="relative border-t border-ink/10 p-2 lg:p-3" ref={ref}>
      <AnimatePresence>
        {buka && (
          <motion.div
            role="menu"
            aria-label="Menu akun"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="absolute bottom-3 left-full z-50 ml-2 w-56 origin-bottom-left overflow-hidden rounded-lg border border-ink/10 bg-white shadow-[0_8px_24px_rgba(28,43,58,0.16)] lg:bottom-full lg:left-3 lg:right-3 lg:mb-2 lg:ml-0 lg:w-auto lg:origin-bottom"
          >
            <div className="border-b border-ink/10 px-3 py-2.5">
              <p className="truncate font-display text-sm font-semibold">{profil.nama}</p>
              <p className="truncate font-mono text-[11px] text-ink/50">{profil.sub}</p>
            </div>
            <Link
              role="menuitem"
              href={`/pengaturan?peran=${peran}`}
              onClick={() => setBuka(false)}
              className="flex items-center gap-2.5 px-3 py-2.5 text-sm text-ink/80 transition-colors hover:bg-ink/5 hover:text-ink"
            >
              <Ikon d={D.gear} />
              Pengaturan
            </Link>
            <Link
              role="menuitem"
              href="/#cara-kerja"
              onClick={() => setBuka(false)}
              className="flex items-center gap-2.5 px-3 py-2.5 text-sm text-ink/80 transition-colors hover:bg-ink/5 hover:text-ink"
            >
              <Ikon d={D.tanya} />
              Bantuan
            </Link>
            <div className="border-t border-ink/10" role="separator" />
            <form action={signOut}>
              <button
                type="submit"
                role="menuitem"
                className="flex w-full items-center gap-2.5 px-3 py-2.5 text-sm text-alert transition-colors hover:bg-orange-50"
              >
                <Ikon d={D.keluar} />
                Keluar
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setBuka((b) => !b)}
        aria-expanded={buka}
        aria-haspopup="menu"
        className="flex w-full items-center justify-center gap-3 rounded-md p-2 text-left transition-colors hover:bg-ink/5 lg:justify-start"
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-stamp-blue font-display text-sm font-bold text-white">
          {profil.inisial}
        </div>
        <div className="hidden min-w-0 flex-1 lg:block">
          <p className="truncate font-display text-sm font-semibold">{profil.nama}</p>
          <p className="truncate font-mono text-[11px] text-ink/50">{profil.sub}</p>
        </div>
        <motion.span
          animate={{ rotate: buka ? 180 : 0 }}
          transition={{ duration: 0.15 }}
          className="hidden text-ink/40 lg:inline"
          aria-hidden="true"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="m6 15 6-6 6 6" />
          </svg>
        </motion.span>
      </button>
    </div>
  );
}

// Menu profil versi ponsel: dropdown dari avatar di top bar — berisi Keluar.
function MobileMenu({
  profil,
  peran,
}: {
  profil: { inisial: string; nama: string; sub: string };
  peran: string;
}) {
  const reduce = useReducedMotion();
  const [buka, setBuka] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!buka) return;
    const klikLuar = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setBuka(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setBuka(false);
    };
    document.addEventListener("mousedown", klikLuar);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", klikLuar);
      document.removeEventListener("keydown", esc);
    };
  }, [buka]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setBuka((b) => !b)}
        aria-expanded={buka}
        aria-haspopup="menu"
        aria-label="Menu akun"
        className="flex h-8 w-8 items-center justify-center rounded-md bg-stamp-blue font-display text-xs font-bold text-white"
      >
        {profil.inisial}
      </button>
      <AnimatePresence>
        {buka && (
          <motion.div
            role="menu"
            aria-label="Menu akun"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="absolute right-0 top-full z-50 mt-2 w-56 origin-top-right overflow-hidden rounded-lg border border-ink/10 bg-white shadow-[0_8px_24px_rgba(28,43,58,0.16)]"
          >
            <div className="border-b border-ink/10 px-3 py-2.5">
              <p className="truncate font-display text-sm font-semibold">{profil.nama}</p>
              <p className="truncate font-mono text-[11px] text-ink/50">{profil.sub}</p>
            </div>
            <Link
              role="menuitem"
              href={`/pengaturan?peran=${peran}`}
              onClick={() => setBuka(false)}
              className="flex items-center gap-2.5 px-3 py-2.5 text-sm text-ink/80 transition-colors hover:bg-ink/5 hover:text-ink"
            >
              <Ikon d={D.gear} />
              Pengaturan
            </Link>
            <Link
              role="menuitem"
              href="/#cara-kerja"
              onClick={() => setBuka(false)}
              className="flex items-center gap-2.5 px-3 py-2.5 text-sm text-ink/80 transition-colors hover:bg-ink/5 hover:text-ink"
            >
              <Ikon d={D.tanya} />
              Bantuan
            </Link>
            <div className="border-t border-ink/10" role="separator" />
            <form action={signOut}>
              <button
                type="submit"
                role="menuitem"
                className="flex w-full items-center gap-2.5 px-3 py-2.5 text-sm text-alert transition-colors hover:bg-orange-50"
              >
                <Ikon d={D.keluar} />
                Keluar
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// App shell ala produk sungguhan: sidebar persisten di desktop, tab bar di mobile.
export default function AppShell({
  peran,
  children,
  profil: profilProp,
}: {
  peran: "pekerja" | "pemberi";
  children: ReactNode;
  profil?: { inisial: string; nama: string; sub: string };
}) {
  const pathname = usePathname();
  const nav = NAV[peran];
  const profil = profilProp ?? PROFIL_DEFAULT[peran];
  const aktif = (href: string) => pathname === href.split("?")[0];

  return (
    <div className="flex min-h-screen">
      {/* Sidebar desktop */}
      <aside className="sticky top-0 hidden h-screen w-[72px] flex-col border-r border-ink/10 bg-white md:flex lg:w-60">
        <div className="flex items-center justify-center px-2 py-5 lg:justify-between lg:px-5">
          <Link
            href="/"
            className="group flex items-center gap-2 font-display text-xl font-bold text-stamp-blue"
          >
            <span className="inline-block -rotate-6 border-2 border-stamp-red px-1 font-mono text-xs font-bold text-stamp-red transition-transform duration-150 group-hover:rotate-0">
              JG
            </span>
            <span className="hidden lg:inline">JAGA</span>
          </Link>
          <div className="hidden items-center gap-1 lg:flex">
            <NotificationBell />
            <ThemeToggle />
          </div>
        </div>
        <nav className="flex-1 space-y-1 px-2 pt-2 lg:px-3" aria-label="Navigasi utama">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              title={n.label}
              className={`relative flex items-center justify-center gap-3 rounded-md px-0 py-2.5 text-sm transition-colors lg:justify-start lg:px-3 ${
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
              <span className="relative hidden lg:inline">{n.label}</span>
            </Link>
          ))}
        </nav>
        <ProfileMenu profil={profil} peran={peran} />
      </aside>

      {/* Konten */}
      <div className="min-w-0 flex-1">
        {/* Top bar mobile */}
        <div className="sticky top-0 z-40 flex items-center justify-between border-b border-ink/10 bg-paper/85 px-4 py-3 backdrop-blur md:hidden">
          <Link href="/" className="flex items-center gap-2 font-display text-lg font-bold text-stamp-blue">
            <span className="inline-block -rotate-6 border-2 border-stamp-red px-1 font-mono text-[10px] font-bold text-stamp-red">
              JG
            </span>
            JAGA
          </Link>
          <div className="flex items-center gap-1">
            <NotificationBell />
            <ThemeToggle />
            <MobileMenu profil={profil} peran={peran} />
          </div>
        </div>

        <main className="pb-20 md:pb-0">{children}</main>
      </div>

      {/* Tab bar mobile */}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 flex justify-around border-t border-ink/10 bg-white/95 py-2 backdrop-blur md:hidden"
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
