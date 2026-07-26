import Link from "next/link";
import AppShell from "@/components/AppShell";
import CountUp from "@/components/CountUp";
import PelamarBoard from "@/components/PelamarBoard";
import Reveal from "@/components/Reveal";
import { setStatusLowongan } from "@/app/actions";
import { Button, Card, Note } from "@/components/ui";
import { apiFetch, inisialDariNama, type Application, type Job } from "@/lib/api";
import { requireUser } from "@/lib/require-user";
import { rupiah } from "@/lib/format";
import { KATEGORI } from "@/lib/wage";

export default async function PemberiPage({
  searchParams,
}: {
  searchParams: { sukses?: string; error?: string };
}) {
  const me = await requireUser({ role: "employer" });

  const [jobsRes, appsRes, agrRes] = await Promise.all([
    apiFetch<Job[]>("/api/jobs/mine"),
    apiFetch<Application[]>("/api/applications/incoming"),
    apiFetch<{ status: string }[]>("/api/agreements"),
  ]);

  const jobs = jobsRes.ok ? jobsRes.data : [];
  const apps = appsRes.ok ? appsRes.data : [];
  const agreements = agrRes.ok ? agrRes.data : [];
  const aktif = jobs.filter((j) => j.status === "published");
  const selesai = agreements.filter((a) => a.status === "completed").length;
  const baru = apps.filter((a) => a.status === "applied" || a.status === "contacted");
  const nama = me.full_name ?? "Pemberi Kerja";
  const profilShell = {
    inisial: inisialDariNama(nama),
    nama,
    sub: `${selesai} kesepakatan selesai`,
  };

  return (
    <AppShell peran="pemberi" profil={profilShell}>
      <div className="mx-auto max-w-6xl px-4 py-8 lg:px-8">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-sm tracking-widest text-stamp-blue">
                AREA PEMBERI KERJA
              </p>
              <h1 className="mt-1 font-display text-3xl font-bold">Halo, {nama} 👋</h1>
              <p className="mt-1 text-ink/70">
                {baru.length
                  ? `${baru.length} pelamar menunggu jawaban Anda.`
                  : "Belum ada pelamar baru."}
              </p>
            </div>
            <Link
              href="/lowongan/baru"
              className="press rounded-md bg-stamp-blue px-5 py-2.5 text-sm font-medium text-white transition-transform duration-150 hover:-translate-y-0.5"
            >
              + Pasang Lowongan
            </Link>
          </div>
        </Reveal>
        <Note message={searchParams.error} />
        <Note message={searchParams.sukses} tone="success" />

        <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-4">
          {[
            { to: aktif.length, label: "lowongan aktif" },
            { to: apps.length, label: "pelamar total" },
            { to: selesai, label: "kesepakatan selesai" },
          ].map((s, i) => (
            <Reveal key={s.label} delay={i * 0.08}>
              <div className="card-elev h-full p-3 text-center transition-transform duration-150 hover:-translate-y-0.5 sm:p-5 sm:text-left">
                <p className="font-mono text-xl font-bold text-upah-gold sm:text-3xl">
                  <CountUp to={s.to} duration={1} />
                </p>
                <p className="mt-1 text-xs text-ink/60 sm:text-sm">{s.label}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1fr_360px]">
          <Reveal delay={0.1}>
            <h2 className="font-display text-xl font-semibold">Pelamar Masuk</h2>
            <p className="mt-1 text-sm text-ink/60">
              Terima untuk membuat kesepakatan berkode — tolak akan menutup lamaran.
            </p>
            <div className="mt-4">
              <PelamarBoard pelamar={apps} />
            </div>
          </Reveal>

          <Reveal delay={0.15}>
            <h2 className="font-display text-xl font-semibold">Lowongan Anda</h2>
            <div className="mt-4 space-y-3">
              {jobs.map((j) => (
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
                      {j.status === "published" ? "tayang" : j.status}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-ink/15 pt-3">
                    <p className="font-mono text-sm font-bold text-upah-gold">
                      {rupiah(j.wage_offered)}/hari
                    </p>
                    <p className="font-mono text-xs text-ink/50">
                      {j.application_count ?? 0} pelamar
                    </p>
                    <form action={setStatusLowongan}>
                      <input type="hidden" name="job_id" value={j.id} />
                      <input
                        type="hidden"
                        name="status"
                        value={j.status === "published" ? "unpublished" : "published"}
                      />
                      <Button type="submit" variant="outline" className="text-xs">
                        {j.status === "published" ? "Unpublish" : "Tayangkan"}
                      </Button>
                    </form>
                  </div>
                </Card>
              ))}
              {!jobs.length && (
                <Card>
                  <p className="text-sm text-ink/70">Belum ada lowongan. Pasang yang pertama.</p>
                  <Link href="/lowongan/baru" className="mt-2 inline-block font-mono text-sm text-stamp-blue hover:underline">
                    + Pasang Lowongan
                  </Link>
                </Card>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </AppShell>
  );
}
