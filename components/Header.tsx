import Link from "next/link";

// Header statis — frontend berjalan tanpa backend.
export default function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-ink/10 bg-paper/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-display text-xl font-bold text-stamp-blue">
          <span className="inline-block -rotate-6 border-2 border-stamp-red px-1 font-mono text-xs font-bold text-stamp-red">
            JG
          </span>
          JAGA
        </Link>
        <nav className="flex items-center gap-5 text-sm">
          <Link href="/lowongan" className="hidden hover:underline sm:inline">
            Cari Pekerjaan
          </Link>
          <Link href="/#cara-kerja" className="hidden hover:underline md:inline">
            Cara Kerja
          </Link>
          <Link href="/#pemberi-kerja" className="hidden hover:underline md:inline">
            Untuk Pemberi Kerja
          </Link>
          <Link href="/masuk" className="hover:underline">
            Masuk
          </Link>
          <Link
            href="/daftar"
            className="rounded-md bg-stamp-blue px-3 py-1.5 font-medium text-white transition-transform duration-150 hover:-translate-y-0.5"
          >
            Daftar
          </Link>
        </nav>
      </div>
    </header>
  );
}
