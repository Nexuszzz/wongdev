import Link from "next/link";
import AppShell from "@/components/AppShell";
import CountUp from "@/components/CountUp";
import { PassbookEntry } from "@/components/PassbookEntry";
import Reveal from "@/components/Reveal";
import { DEMO_ENTRIES } from "@/lib/demo";

export const metadata = { title: "Buku Kerja — JAGA" };

// Buku Kerja: semua entri kerja tercatat, permanen dan sah.
export default function BukuKerjaPage() {
  return (
    <AppShell peran="pekerja">
      <div className="mx-auto max-w-3xl px-4 py-8 lg:px-8">
        <Reveal>
          <p className="font-mono text-sm tracking-widest text-stamp-blue">BUKU KERJA</p>
          <h1 className="mt-1 font-display text-3xl font-bold">Buku Kerja Andi Pratama</h1>
          <p className="mt-1 text-ink/70">
            Setiap pekerjaan selesai tercatat permanen di sini — bukti kerja Anda yang sah.
          </p>
        </Reveal>

        {/* Ringkasan */}
        <div className="mt-6 grid grid-cols-3 gap-4">
          {[
            { to: 34, label: "entri tercatat", suffix: "" },
            { to: 4.9, label: "rata-rata penilaian", suffix: "/5", decimals: 1 },
            { to: 6.8, label: "juta upah tercatat", suffix: " jt", decimals: 1 },
          ].map((s, i) => (
            <Reveal key={s.label} delay={i * 0.08}>
              <div className="card-elev p-4 text-center">
                <p className="font-mono text-xl font-bold text-upah-gold sm:text-2xl">
                  <CountUp to={s.to} suffix={s.suffix} decimals={s.decimals ?? 0} duration={1} />
                </p>
                <p className="mt-1 text-xs text-ink/60">{s.label}</p>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Berjalan */}
        <Reveal delay={0.1}>
          <h2 className="mt-8 font-display text-lg font-semibold">Berjalan</h2>
          <div className="mt-3">
            <Link href="/kesepakatan/demo" className="block">
              <PassbookEntry
                code="JAG-2026-R5TN2C"
                title="Rapikan taman + pangkas pohon"
                party="Vila Dago Asri"
                date="12 Jul 2026"
                wage="Rp 110.000"
                status="ongoing"
              />
            </Link>
          </div>
        </Reveal>

        {/* Selesai */}
        <Reveal delay={0.15}>
          <h2 className="mt-8 font-display text-lg font-semibold">Selesai &amp; Distempel</h2>
          <div className="mt-3 space-y-3">
            {DEMO_ENTRIES.map((e) => (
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
          <p className="mt-4 text-center font-mono text-xs text-ink/40">
            Menampilkan 4 dari 34 entri
          </p>
        </Reveal>
      </div>
    </AppShell>
  );
}
