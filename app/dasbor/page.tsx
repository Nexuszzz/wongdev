import Link from "next/link";
import Header from "@/components/Header";
import { PassbookEntry } from "@/components/PassbookEntry";
import Reveal from "@/components/Reveal";
import { Card, Note } from "@/components/ui";
import { DEMO_ENTRIES, DEMO_JOBS, DEMO_LAMARAN } from "@/lib/demo";
import { rupiah } from "@/lib/format";
import { KATEGORI } from "@/lib/wage";

// Mode demo: toggle peran lewat query ?peran=pekerja|pemberi
export default function DasborPage({
  searchParams,
}: {
  searchParams: { peran?: string; sukses?: string };
}) {
  const pemberi = searchParams.peran === "pemberi";

  return (
    <>
      <Header />
      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="font-display text-2xl font-bold">
            {pemberi ? "Dasbor Pemberi Kerja" : "Buku Kerja Andi Pratama"}
          </h1>
          <div className="flex gap-1 rounded-md border border-ink/15 bg-white p-1 font-mono text-xs">
            <Link
              href="/dasbor"
              className={`rounded px-3 py-1.5 ${!pemberi ? "bg-stamp-blue text-white" : "text-ink/70"}`}
            >
              Pekerja
            </Link>
            <Link
              href="/dasbor?peran=pemberi"
              className={`rounded px-3 py-1.5 ${pemberi ? "bg-stamp-blue text-white" : "text-ink/70"}`}
            >
              Pemberi Kerja
            </Link>
          </div>
        </div>
        <Note message={searchParams.sukses} tone="success" />

        {pemberi ? (
          <>
            <div className="mt-4 flex justify-end">
              <Link
                href="/lowongan/baru"
                className="rounded-md bg-stamp-blue px-4 py-2 text-sm font-medium text-white transition-transform duration-150 hover:-translate-y-0.5"
              >
                Pasang Lowongan
              </Link>
            </div>
            <Reveal className="mt-4 space-y-3">
              {DEMO_JOBS.slice(0, 3).map((j, i) => (
                <Card key={j.id} className="flex flex-wrap items-center justify-between gap-4 transition-transform duration-150 hover:-translate-y-0.5">
                  <div>
                    <Link href={`/lowongan/${j.id}`} className="font-display font-semibold text-stamp-blue hover:underline">
                      {j.title}
                    </Link>
                    <p className="text-sm text-ink/70">
                      {KATEGORI[j.category]?.label ?? j.category} · {[4, 2, 6][i]} pelamar · tayang
                    </p>
                  </div>
                  <p className="font-mono text-lg font-bold text-upah-gold">{rupiah(j.wage)}/hari</p>
                </Card>
              ))}
            </Reveal>
          </>
        ) : (
          <>
            <p className="mt-1 text-sm text-ink/70">
              Setiap pekerjaan selesai tercatat permanen di sini — bukti kerja Anda yang sah.
            </p>
            <Reveal className="mt-6 space-y-3">
              <Link href="/kesepakatan/demo" className="block">
                <PassbookEntry
                  code="JAG-2026-R5TN2C"
                  title="Rapikan taman + pangkas pohon"
                  party="Vila Dago Asri"
                  date="12 Jul 2026"
                  wage="Rp\u00a0110.000"
                  status="ongoing"
                />
              </Link>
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
            </Reveal>
            <section className="mt-10">
              <h2 className="font-display text-xl font-semibold">Lamaran Berjalan</h2>
              <div className="mt-3 space-y-3">
                {DEMO_LAMARAN.map((a) => (
                  <Card key={a.id} className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <Link href={`/lowongan/${a.jobId}`} className="font-display font-semibold text-stamp-blue hover:underline">
                        {a.title}
                      </Link>
                      <p className="text-sm text-ink/70">{a.employer}</p>
                    </div>
                    <span className="font-mono text-xs text-ink/70">{a.status}</span>
                  </Card>
                ))}
              </div>
            </section>
          </>
        )}
      </main>
    </>
  );
}
