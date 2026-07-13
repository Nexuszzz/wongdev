import Link from "next/link";
import { notFound } from "next/navigation";
import AppShell from "@/components/AppShell";
import BackButton from "@/components/BackButton";
import Reveal from "@/components/Reveal";
import { Card } from "@/components/ui";
import { DEMO_JOBS } from "@/lib/demo";
import { rupiah } from "@/lib/format";
import { KATEGORI } from "@/lib/wage";

// Detail lowongan — dalam app shell, dengan tombol kembali.
export default function JobDetailPage({ params }: { params: { id: string } }) {
  const job = DEMO_JOBS.find((j) => j.id === params.id);
  if (!job) notFound();

  return (
    <AppShell peran="pekerja">
      <div className="mx-auto max-w-3xl px-4 py-8 lg:px-8">
        <BackButton fallback="/pekerja" label="Kembali" />

        <Reveal>
          <Card className="mt-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md bg-ink font-display text-xl font-bold text-paper">
                  {job.employer.charAt(0)}
                </div>
                <div>
                  <h1 className="font-display text-2xl font-bold">{job.title}</h1>
                  <p className="mt-1 text-sm text-ink/70">
                    {job.employer} · {job.location} · {job.postedAt}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <span className="rounded-full border border-ink/15 px-2 py-0.5 font-mono text-[11px] text-ink/60">
                      {KATEGORI[job.category]?.label ?? job.category}
                    </span>
                    <span className="rounded-full border border-upah-gold/50 px-2 py-0.5 font-mono text-[11px] text-upah-gold">
                      Upah Wajar ✓
                    </span>
                  </div>
                </div>
              </div>
              <p className="font-mono text-xl font-bold text-upah-gold">
                {rupiah(job.wage)}
                <span className="text-xs font-normal text-ink/50">/hari</span>
              </p>
            </div>
            <p className="mt-4 border-t border-dashed border-ink/15 pt-4 text-sm text-ink/80">
              Lingkup kerja dijelaskan langsung oleh pemberi kerja melalui pesan. Upah sudah lolos
              Kalkulator Upah Wajar untuk kategori ini.
            </p>
          </Card>
        </Reveal>

        <Reveal delay={0.1}>
          <Card className="mt-4">
            <div className="flex flex-wrap gap-3">
              <Link
                href="/kesepakatan/demo"
                className="press rounded-md bg-stamp-blue px-5 py-2.5 text-sm font-medium text-white transition-transform duration-150 hover:-translate-y-0.5"
              >
                Lamar Pekerjaan Ini
              </Link>
              <Link
                href="/pesan/c1"
                className="press rounded-md border border-ink/25 px-5 py-2.5 text-sm font-medium transition-transform duration-150 hover:-translate-y-0.5"
              >
                Tanya Dulu
              </Link>
            </div>
            <p className="mt-3 font-mono text-xs text-ink/50">
              Melamar akan membuat kesepakatan berkode setelah diterima pemberi kerja.
            </p>
          </Card>
        </Reveal>
      </div>
    </AppShell>
  );
}
