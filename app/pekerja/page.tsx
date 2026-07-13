import Link from "next/link";
import AppShell from "@/components/AppShell";
import JobSearch from "@/components/JobSearch";
import { PassbookEntry } from "@/components/PassbookEntry";
import ProgressRing from "@/components/ProgressRing";
import Reveal from "@/components/Reveal";
import { DEMO_ENTRIES, DEMO_JOBS, DEMO_LAMARAN } from "@/lib/demo";
import { rupiah } from "@/lib/format";
import { KATEGORI } from "@/lib/wage";

// Beranda pekerja: lowongan pilihan + pencarian + right rail profil.
export default function PekerjaPage() {
  const unggulan = DEMO_JOBS.slice(0, 2);
  return (
    <AppShell peran="pekerja">
      <div className="mx-auto max-w-6xl px-4 py-8 lg:px-8">
        <Reveal>
          <p className="font-mono text-sm tracking-widest text-stamp-blue">BERANDA</p>
          <h1 className="mt-1 font-display text-3xl font-bold">Halo, Andi 👋</h1>
          <p className="mt-1 text-ink/70">
            6 lowongan cocok dengan keahlian Anda hari ini — semuanya lolos Upah Wajar.
          </p>
        </Reveal>

        {/* Lowongan pilihan: geser horizontal di ponsel, grid di layar lebar */}
        <div className="-mx-4 mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0">
          {unggulan.map((j, i) => (
            <Reveal key={j.id} delay={i * 0.1} className="min-w-[280px] shrink-0 snap-start sm:min-w-0">
              <Link
                href={`/lowongan/${j.id}`}
                className="card-elev tint-featured relative block h-full overflow-hidden p-5"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-3 -top-6 font-display text-[7rem] font-bold leading-none text-stamp-blue/5"
                >
                  {j.employer.charAt(0)}
                </span>
                <span className="relative inline-block rounded-full border border-stamp-blue/30 bg-white px-2.5 py-0.5 font-mono text-[11px] text-stamp-blue">
                  ✦ Pilihan untuk Anda
                </span>
                <p className="relative mt-3 font-display text-lg font-semibold">{j.title}</p>
                <p className="relative mt-0.5 text-sm text-ink/70">
                  {j.employer} · {j.location}
                </p>
                <div className="relative mt-4 flex items-center justify-between">
                  <p className="font-mono text-lg font-bold text-upah-gold">
                    {rupiah(j.wage)}
                    <span className="text-xs font-normal text-ink/50">/hari</span>
                  </p>
                  <span className="font-mono text-xs text-ink/50">
                    {KATEGORI[j.category]?.label}
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1fr_320px]">
          <Reveal delay={0.1}>
            <h2 className="font-display text-xl font-semibold">Semua Lowongan</h2>
            <div className="mt-4">
              <JobSearch />
            </div>
          </Reveal>

          <aside className="space-y-4">
            {/* Profil dengan ring */}
            <Reveal delay={0.15}>
              <div className="card-elev p-5">
                <div className="flex items-center gap-4">
                  <ProgressRing value={80} />
                  <div className="flex-1">
                    <p className="font-display font-semibold">Andi Pratama</p>
                    <p className="font-mono text-xs text-ink/60">34 entri · ★ 4,9</p>
                    <Link href="/pengaturan" className="nav-link mt-1 inline-block font-mono text-xs text-stamp-blue">
                      Lengkapi profil →
                    </Link>
                  </div>
                </div>
                <p className="mt-3 text-xs text-ink/60">
                  Tambahkan nomor HP untuk mencapai 100% — profil lengkap 3× lebih sering
                  dihubungi.
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {["Tukang Kebun", "Buruh Angkut", "Kurir"].map((s) => (
                    <span
                      key={s}
                      className="rounded-full border border-ink/15 px-2.5 py-0.5 font-mono text-[11px] text-ink/60"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </Reveal>

            {/* Buku kerja mini — di ponsel sudah ada di tab bar, sembunyikan agar halaman tidak memanjang */}
            <Reveal delay={0.2} className="hidden lg:block">
              <div className="card-elev p-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-semibold">Buku Kerja</h2>
                  <Link
                    href="/pekerja/buku-kerja"
                    className="font-mono text-xs text-stamp-blue hover:underline"
                  >
                    Lihat semua →
                  </Link>
                </div>
                <div className="mt-3 space-y-2">
                  {DEMO_ENTRIES.slice(0, 2).map((e) => (
                    <Link key={e.code} href="/kesepakatan/demo?status=selesai" className="block">
                      <PassbookEntry
                        code={e.code}
                        title={e.title}
                        party={e.party}
                        date={e.date}
                        wage={e.wage}
                        status="completed"
                      />
                    </Link>
                  ))}
                </div>
              </div>
            </Reveal>

            {/* Lamaran mini — sama, hanya layar lebar */}
            <Reveal delay={0.25} className="hidden lg:block">
              <div className="card-elev p-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-semibold">Lamaran Berjalan</h2>
                  <Link href="/pekerja/lamaran" className="font-mono text-xs text-stamp-blue hover:underline">
                    Lihat semua →
                  </Link>
                </div>
                <ul className="mt-3 space-y-3">
                  {DEMO_LAMARAN.map((a) => (
                    <li key={a.id} className="flex items-center justify-between gap-2 text-sm">
                      <div className="min-w-0">
                        <Link
                          href={`/lowongan/${a.jobId}`}
                          className="block truncate font-medium hover:text-stamp-blue hover:underline"
                        >
                          {a.title}
                        </Link>
                        <p className="truncate text-xs text-ink/60">{a.employer}</p>
                      </div>
                      <span className="shrink-0 rounded-full border border-stamp-blue/40 px-2 py-0.5 font-mono text-[11px] text-stamp-blue">
                        {a.status}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
