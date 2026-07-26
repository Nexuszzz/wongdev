import Link from "next/link";
import { notFound } from "next/navigation";
import AppShell from "@/components/AppShell";
import BackButton from "@/components/BackButton";
import Reveal from "@/components/Reveal";
import { lamarLowongan, mulaiPercakapan } from "@/app/actions";
import { Button, Card, Note } from "@/components/ui";
import { apiFetch, getMe, inisialDariNama, type Job } from "@/lib/api";
import { rupiah } from "@/lib/format";
import { KATEGORI } from "@/lib/wage";

export default async function JobDetailPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { error?: string; sukses?: string };
}) {
  const me = await getMe();
  const jobRes = await apiFetch<Job>(`/api/jobs/${params.id}`);
  if (!jobRes.ok) notFound();
  const job = jobRes.data;

  const isEmployer = me?.role === "employer";
  const isOwner = me?.id === job.employer_id;
  const peran = isEmployer ? "pemberi" : "pekerja";
  const nama = me?.full_name ?? (isEmployer ? "Pemberi Kerja" : "Pekerja");

  let apps: { id: string; worker_name?: string; status: string; worker_id: string; agreement_id?: string }[] = [];
  if (isOwner) {
    const aRes = await apiFetch<typeof apps>(`/api/jobs/${params.id}/applications`);
    if (aRes.ok) apps = aRes.data;
  }

  return (
    <AppShell
      peran={peran}
      profil={{
        inisial: inisialDariNama(nama),
        nama,
        sub: isEmployer ? "Detail lowongan" : "Cari kerja",
      }}
    >
      <div className="mx-auto max-w-3xl px-4 py-8 lg:px-8">
        <BackButton fallback={isEmployer ? "/pemberi" : "/pekerja"} label="Kembali" />
        <Note message={searchParams.error} />
        <Note message={searchParams.sukses} tone="success" />

        <Reveal>
          <Card className="mt-4">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-start gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md bg-ink font-display text-xl font-bold text-paper">
                  {(job.employer_name ?? "?").charAt(0)}
                </div>
                <div>
                  <h1 className="font-display text-2xl font-bold">{job.title}</h1>
                  <p className="mt-1 text-sm text-ink/70">
                    {job.employer_name}
                    {job.location_text ? ` · ${job.location_text}` : ""}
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
                {rupiah(job.wage_offered)}
                <span className="text-xs font-normal text-ink/50">/hari</span>
              </p>
            </div>
            {job.description && (
              <p className="mt-4 border-t border-dashed border-ink/15 pt-4 text-sm text-ink/80 whitespace-pre-wrap">
                {job.description}
              </p>
            )}
          </Card>
        </Reveal>

        {!me && (
          <Reveal delay={0.1}>
            <Card className="mt-4">
              <p className="text-sm">Masuk sebagai pekerja untuk melamar lowongan ini.</p>
              <Link
                href="/masuk"
                className="mt-3 inline-block rounded-md bg-stamp-blue px-5 py-2.5 text-sm font-medium text-white"
              >
                Masuk untuk Melamar
              </Link>
            </Card>
          </Reveal>
        )}

        {me?.role === "worker" && !isOwner && (
          <Reveal delay={0.1}>
            <Card className="mt-4">
              <div className="flex flex-wrap gap-3">
                <form action={lamarLowongan}>
                  <input type="hidden" name="job_id" value={job.id} />
                  <Button type="submit">Lamar Pekerjaan Ini</Button>
                </form>
                <form action={mulaiPercakapan}>
                  <input type="hidden" name="employer_id" value={job.employer_id} />
                  <input type="hidden" name="worker_id" value={me.id} />
                  <input type="hidden" name="job_id" value={job.id} />
                  <Button type="submit" variant="outline">
                    Tanya Dulu
                  </Button>
                </form>
              </div>
              <p className="mt-3 font-mono text-xs text-ink/50">
                Melamar akan membuat kesepakatan berkode setelah diterima pemberi kerja.
              </p>
            </Card>
          </Reveal>
        )}

        {isOwner && (
          <Reveal delay={0.1}>
            <Card className="mt-4">
              <h2 className="font-display font-semibold">Pelamar ({apps.length})</h2>
              <ul className="mt-3 space-y-2">
                {apps.map((a) => (
                  <li key={a.id} className="flex items-center justify-between text-sm">
                    <span>{a.worker_name ?? a.worker_id}</span>
                    <span className="font-mono text-xs text-stamp-blue">{a.status}</span>
                  </li>
                ))}
                {!apps.length && <li className="text-ink/60">Belum ada yang melamar.</li>}
              </ul>
              <Link href="/pemberi" className="mt-3 inline-block font-mono text-xs text-stamp-blue hover:underline">
                Kelola di beranda pemberi →
              </Link>
            </Card>
          </Reveal>
        )}
      </div>
    </AppShell>
  );
}
