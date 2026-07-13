import Link from "next/link";

// Header statis — frontend berjalan tanpa backend.
export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-ink/10 bg-paper/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link
          href="/"
          className="group flex items-center gap-2 font-display text-xl font-bold text-stamp-blue"
        >
          <span className="inline-block -rotate-6 border-2 border-stamp-red px-1 font-mono text-xs font-bold text-stamp-red transition-transform duration-150 group-hover:rotate-0">
            JG
          </span>
          JAGA
        </Link>
        <nav className="flex items-center gap-5 text-sm">
          <Link href="/lowongan" className="nav-link hidden sm:inline">
            Cari Pekerjaan
          </Link>
          <Link href="/#cara-kerja" className="nav-link hidden md:inline">
            Cara Kerja
          </Link>
          <Link href="/#pemberi-kerja" className="nav-link hidden md:inline">
            Untuk Pemberi Kerja
          </Link>
          <Link href="/pengaturan" className="nav-link hidden sm:inline" aria-label="Pengaturan">
            Pengaturan
          </Link>
          <Link href="/masuk" className="nav-link">
            Masuk
          </Link>
          <Link
            href="/daftar"
            className="press rounded-md bg-stamp-blue px-3 py-1.5 font-medium text-white transition-transform duration-150 hover:-translate-y-0.5"
          >
            Daftar
          </Link>
        </nav>
      </div>
    </header>
  );
}
