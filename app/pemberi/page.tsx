import Link from "next/link";
import Header from "@/components/Header";
import CountUp from "@/components/CountUp";
import PelamarBoard from "@/components/PelamarBoard";
import Reveal from "@/components/Reveal";
import { Card, Note } from "@/components/ui";
import { DEMO_JOBS } from "@/lib/demo";
import { rupiah } from "@/lib/format";
import { KATEGORI } from "@/lib/wage";

// Area pemberi kerja: statistik, pelamar masuk, lowongan aktif.
export default function PemberiPage({
  searchParams,
}: {
  searchParams: { sukses?: string };
}) {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-sm tracking-widest text-stamp-blue">
                AREA PEMBERI KERJA
              </p>
              <h1 className="mt-1 font-display text-3xl font-bold">Halo, Vila Dago Asri 👋</h1>
              <p className="mt-1 text-ink/70">3 pelamar baru menunggu jawaban Anda.</p>
            </div>
            <div className="flex gap-2">
              <Link
                href="/pengaturan"
                className="press rounded-md border border-ink/25 px-5 py-2.5 text-sm font-medium transition-transform duration-150 hover:-translate-y-0.5"
              >
                Pengaturan
              </Link>
              <Link
                href="/lowongan/baru"
                className="press rounded-md bg-stamp-blue px-5 py-2.5 text-sm font-medium text-white transition-transform duration-150 hover:-translate-y-0.5"
              >
                + Pasang Lowongan
              </Link>
            </div>
          </div>
        </Reveal>
        <Note message={searchParams.sukses} tone="success" />

        {/* Statistik */}
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            { to: 3, label: "lowongan aktif", suffix: "" },
            { to: 12, label: "pelamar total", suffix: "" },
            { to: 8, label: "kesepakatan selesai", suffix: "" },
          ].map((s, i) => (
            <Reveal key={s.label} delay={i * 0.08}>
              <Card className="transition-transform duration-150 hover:-translate-y-0.5">
                <p className="font-mono text-3xl font-bold text-upah-gold">
                  <CountUp to={s.to} suffix={s.suffix} duration={1} />
                </p>
                <p className="mt-1 text-sm text-ink/60">{s.label}</p>
              </Card>
            </Reveal>
          ))}
        </div>

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1fr_360px]">
          {/* Pelamar masuk */}
          <Reveal delay={0.1}>
            <h2 className="font-display text-xl font-semibold">Pelamar Baru</h2>
            <p className="mt-1 text-sm text-ink/60">
              Terima untuk langsung membuat kesepakatan berkode — tolak akan memberi kabar sopan
              ke pelamar.
            </p>
            <div className="mt-4">
              <PelamarBoard />
            </div>
          </Reveal>

          {/* Lowongan aktif */}
          <Reveal delay={0.15}>
            <h2 className="font-display text-xl font-semibold">Lowongan Aktif</h2>
            <div className="mt-4 space-y-3">
              {DEMO_JOBS.slice(0, 3).map((j, i) => (
                <Card
                  key={j.id}
                  className="transition-all duration-150 hover:-translate-y-0.5 hover:border-stamp-blue/40"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={`/lowongan/${j.id}`}
                        className="font-display font-semibold hover:text-stamp-blue hover:underline"
                      >
                        {j.title}
                      </Link>
                      <p className="mt-0.5 text-sm text-ink/60">
                        {KATEGORI[j.category]?.label ?? j.category}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full border border-stamp-blue/40 px-2 py-0.5 font-mono text-[11px] text-stamp-blue">
                      tayang
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-dashed border-ink/15 pt-3">
                    <p className="font-mono text-sm font-bold text-upah-gold">
                      {rupiah(j.wage)}/hari
                    </p>
                    <p className="font-mono text-xs text-ink/50">{[4, 2, 6][i]} pelamar</p>
                  </div>
                </Card>
              ))}
            </div>
          </Reveal>
        </div>
      </main>
    </>
  );
}
