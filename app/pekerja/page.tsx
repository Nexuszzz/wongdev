import Link from "next/link";
import Header from "@/components/Header";
import JobSearch from "@/components/JobSearch";
import { PassbookEntry } from "@/components/PassbookEntry";
import Reveal from "@/components/Reveal";
import { DEMO_ENTRIES, DEMO_LAMARAN } from "@/lib/demo";

// Area pekerja: cari kerja + ringkasan buku kerja.
export default function PekerjaPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Reveal>
          <p className="font-mono text-sm tracking-widest text-stamp-blue">AREA PEKERJA</p>
          <h1 className="mt-1 font-display text-3xl font-bold">Halo, Andi 👋</h1>
          <p className="mt-1 text-ink/70">
            6 lowongan cocok dengan keahlian Anda hari ini — semuanya lolos Upah Wajar.
          </p>
        </Reveal>

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_320px]">
          <Reveal delay={0.1}>
            <JobSearch />
          </Reveal>

          <aside className="space-y-4">
            {/* Profil */}
            <Reveal delay={0.15}>
              <div className="rounded-lg border border-ink/15 bg-white p-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-md bg-stamp-blue font-display text-lg font-bold text-white">
                    AP
                  </div>
                  <div className="flex-1">
                    <p className="font-display font-semibold">Andi Pratama</p>
                    <p className="font-mono text-xs text-ink/60">34 entri · ★ 4,9</p>
                  </div>
                  <Link
                    href="/pengaturan"
                    className="nav-link font-mono text-xs text-stamp-blue"
                  >
                    Pengaturan
                  </Link>
                </div>
                <div className="mt-4">
                  <div className="flex justify-between text-xs">
                    <span className="text-ink/60">Kelengkapan profil</span>
                    <span className="font-mono font-bold text-stamp-blue">80%</span>
                  </div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-ink/10">
                    <div className="h-full w-4/5 rounded-full bg-stamp-blue" />
                  </div>
                  <p className="mt-2 text-xs text-ink/60">
                    Tambahkan nomor HP untuk mencapai 100% — profil lengkap 3× lebih sering
                    dihubungi.
                  </p>
                </div>
                <div className="mt-4 flex flex-wrap gap-1.5">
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

            {/* Buku kerja mini */}
            <Reveal delay={0.2}>
              <div className="rounded-lg border border-ink/15 bg-white p-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-semibold">Buku Kerja</h2>
                  <Link
                    href="/kesepakatan/demo?status=selesai"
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

            {/* Lamaran berjalan */}
            <Reveal delay={0.25}>
              <div className="rounded-lg border border-ink/15 bg-white p-5">
                <h2 className="font-display font-semibold">Lamaran Berjalan</h2>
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
      </main>
    </>
  );
}
