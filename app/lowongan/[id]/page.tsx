import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import { Card } from "@/components/ui";
import { DEMO_JOBS } from "@/lib/demo";
import { rupiah } from "@/lib/format";
import { KATEGORI } from "@/lib/wage";

// Mode demo: detail lowongan dari data contoh.
export default function JobDetailPage({ params }: { params: { id: string } }) {
  const job = DEMO_JOBS.find((j) => j.id === params.id);
  if (!job) notFound();

  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-8">
        <Card>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-bold">{job.title}</h1>
              <p className="mt-1 text-sm text-ink/70">
                {KATEGORI[job.category]?.label ?? job.category} · {job.employer} · {job.location}{" "}
                · {job.postedAt}
              </p>
            </div>
            <p className="font-mono text-xl font-bold text-upah-gold">{rupiah(job.wage)}/hari</p>
          </div>
          <p className="mt-4 text-sm text-ink/80">
            Lingkup kerja dijelaskan langsung oleh pemberi kerja melalui pesan. Upah sudah lolos
            Kalkulator Upah Wajar untuk kategori ini.
          </p>
        </Card>

        <Card className="mt-4">
          <div className="flex flex-wrap gap-3">
            <Link
              href="/kesepakatan/demo"
              className="rounded-md bg-stamp-blue px-5 py-2.5 text-sm font-medium text-white transition-transform duration-150 hover:-translate-y-0.5"
            >
              Lamar Pekerjaan Ini
            </Link>
            <Link
              href="/pesan/c1"
              className="rounded-md border border-ink/25 px-5 py-2.5 text-sm font-medium transition-transform duration-150 hover:-translate-y-0.5"
            >
              Tanya Dulu
            </Link>
          </div>
        </Card>
      </main>
    </>
  );
}
