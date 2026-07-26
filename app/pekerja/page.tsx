import Link from "next/link";
import AppShell from "@/components/AppShell";
import JobSearch from "@/components/JobSearch";
import { PassbookEntry } from "@/components/PassbookEntry";
import ProgressRing from "@/components/ProgressRing";
import Reveal from "@/components/Reveal";
import { apiFetch, inisialDariNama, type Agreement, type Application, type Job } from "@/lib/api";
import { requireUser } from "@/lib/require-user";
import { rupiah } from "@/lib/format";
import { KATEGORI } from "@/lib/wage";
import { tanggal } from "@/lib/format";

export default async function PekerjaPage() {
  const me = await requireUser({ role: "worker" });

  const [jobsRes, appsRes, agrRes, savedRes] = await Promise.all([
    apiFetch<Job[]>("/api/jobs"),
    apiFetch<Application[]>("/api/applications/mine"),
    apiFetch<Agreement[]>("/api/agreements"),
    apiFetch<Job[]>("/api/saved"),
  ]);

  const jobs = jobsRes.ok ? jobsRes.data : [];
  const apps = appsRes.ok ? appsRes.data : [];
  const agreements = agrRes.ok ? agrRes.data : [];
  const savedIds = savedRes.ok ? savedRes.data.map((j) => j.id) : [];
  const selesai = agreements.filter((a) => a.status === "completed");
  const ongoing = agreements.filter((a) => a.status === "ongoing");
  const unggulan = jobs.slice(0, 2);
  const nama = me.full_name ?? "Pekerja";
  const skillLabels = (me.categories ?? []).map((c) => KATEGORI[c.category]?.label ?? c.category);
  const profilShell = {
    inisial: inisialDariNama(nama),
    nama,
    sub: `${selesai.length} entri tercatat`,
  };
  const kelengkapan =
    40 +
    (me.phone ? 20 : 0) +
    (me.location_text ? 20 : 0) +
    ((me.categories?.length ?? 0) > 0 ? 20 : 0);

  return (
    <AppShell peran="pekerja" profil={profilShell}>
      <div className="mx-auto max-w-6xl px-4 py-8 lg:px-8">
        <Reveal>
          <p className="font-mono text-sm tracking-widest text-stamp-blue">BERANDA</p>
          <h1 className="mt-1 font-display text-3xl font-bold">Halo, {nama.split(" ")[0]} 👋</h1>
          <p className="mt-1 text-ink/70">
            {jobs.length
              ? `${jobs.length} lowongan terbuka — semuanya lolos Upah Wajar.`
              : "Belum ada lowongan terbuka. Cek lagi nanti."}
          </p>
        </Reveal>

        {unggulan.length > 0 && (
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
                    {(j.employer_name ?? "?").charAt(0)}
                  </span>
                  <span className="relative inline-block rounded-full border border-stamp-blue/30 bg-white px-2.5 py-0.5 font-mono text-[11px] text-stamp-blue">
                    ✦ Lowongan terbuka
                  </span>
                  <p className="relative mt-3 font-display text-lg font-semibold">{j.title}</p>
                  <p className="relative mt-0.5 text-sm text-ink/70">
                    {j.employer_name}
                    {j.location_text ? ` · ${j.location_text}` : ""}
                  </p>
                  <div className="relative mt-4 flex items-center justify-between">
                    <p className="font-mono text-lg font-bold text-upah-gold">
                      {rupiah(j.wage_offered)}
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
        )}

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-[1fr_320px]">
          <Reveal delay={0.1}>
            <h2 className="font-display text-xl font-semibold">Semua Lowongan</h2>
            <div className="mt-4">
              <JobSearch jobs={jobs} savedIds={savedIds} />
            </div>
          </Reveal>

          <aside className="space-y-4">
            <Reveal delay={0.15}>
              <div className="card-elev p-5">
                <div className="flex items-center gap-4">
                  <ProgressRing value={kelengkapan} />
                  <div className="flex-1">
                    <p className="font-display font-semibold">{nama}</p>
                    <p className="font-mono text-xs text-ink/60">{selesai.length} entri selesai</p>
                    <Link href="/pengaturan" className="nav-link mt-1 inline-block font-mono text-xs text-stamp-blue">
                      Lengkapi profil →
                    </Link>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {skillLabels.length ? (
                    skillLabels.map((s) => (
                      <span
                        key={s}
                        className="rounded-full border border-ink/15 px-2.5 py-0.5 font-mono text-[11px] text-ink/60"
                      >
                        {s}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-ink/50">Belum pilih keahlian</span>
                  )}
                </div>
              </div>
            </Reveal>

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
                  {[...ongoing, ...selesai].slice(0, 2).map((e) => (
                    <Link key={e.id} href={`/kesepakatan/${e.id}`} className="block">
                      <PassbookEntry
                        code={e.agreement_code}
                        title={e.job_title}
                        party={e.employer_name}
                        date={tanggal(e.start_date)}
                        wage={rupiah(e.agreed_wage)}
                        status={e.status === "completed" ? "completed" : "ongoing"}
                      />
                    </Link>
                  ))}
                  {!agreements.length && (
                    <p className="text-sm text-ink/60">Belum ada entri. Selesaikan pekerjaan pertama Anda.</p>
                  )}
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.25} className="hidden lg:block">
              <div className="card-elev p-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-display font-semibold">Lamaran Berjalan</h2>
                  <Link href="/pekerja/lamaran" className="font-mono text-xs text-stamp-blue hover:underline">
                    Lihat semua →
                  </Link>
                </div>
                <ul className="mt-3 space-y-3">
                  {apps.slice(0, 3).map((a) => (
                    <li key={a.id} className="flex items-center justify-between gap-2 text-sm">
                      <div className="min-w-0">
                        <Link
                          href={`/lowongan/${a.job_id}`}
                          className="block truncate font-medium hover:text-stamp-blue hover:underline"
                        >
                          {a.job_title}
                        </Link>
                        <p className="truncate text-xs text-ink/60">{a.employer_name}</p>
                      </div>
                      <span className="shrink-0 rounded-full border border-stamp-blue/40 px-2 py-0.5 font-mono text-[11px] text-stamp-blue">
                        {a.status}
                      </span>
                    </li>
                  ))}
                  {!apps.length && <li className="text-sm text-ink/60">Belum ada lamaran.</li>}
                </ul>
              </div>
            </Reveal>
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
