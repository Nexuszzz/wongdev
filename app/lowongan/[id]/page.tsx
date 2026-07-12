import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@/components/Header";
import {
  lamarLowongan,
  mulaiPercakapan,
  terimaLamaran,
  tolakLamaran,
  tutupLowongan,
} from "@/app/actions";
import { Button, Card, Input, Note } from "@/components/ui";
import { rupiah, tanggal } from "@/lib/format";
import { KATEGORI } from "@/lib/wage";
import { createClient } from "@/lib/supabase/server";

export default async function JobDetailPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { error?: string; sukses?: string };
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: job } = await supabase
    .from("jobs")
    .select("*, employer:profiles(id, full_name, verified_status)")
    .eq("id", params.id)
    .single();
  if (!job) notFound();

  const isOwner = user?.id === job.employer_id;
  let applications: any[] | null = null;
  let myApp: any = null;
  let myRole: string | null = null;

  if (isOwner) {
    const { data } = await supabase
      .from("applications")
      .select("*, worker:profiles(id, full_name), agreement:agreements(id)")
      .eq("job_id", job.id)
      .order("created_at");
    applications = data;
  } else if (user) {
    const [{ data: app }, { data: prof }] = await Promise.all([
      supabase
        .from("applications")
        .select("id, status, agreement:agreements(id)")
        .eq("job_id", job.id)
        .eq("worker_id", user.id)
        .maybeSingle(),
      supabase.from("profiles").select("role").eq("id", user.id).single(),
    ]);
    myApp = app;
    myRole = prof?.role ?? null;
  }

  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-8">
        <Note message={searchParams.error} />
        <Note message={searchParams.sukses} tone="success" />

        <Card>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl font-bold">{job.title}</h1>
              <p className="mt-1 text-sm text-ink/70">
                {KATEGORI[job.category]?.label ?? job.category} · {job.employer?.full_name} ·
                terbit {tanggal(job.created_at)}
              </p>
            </div>
            <p className="font-mono text-xl font-bold text-upah-gold">
              {rupiah(job.wage_offered)}/hari
            </p>
          </div>
          {job.description && <p className="mt-4 whitespace-pre-line text-sm">{job.description}</p>}
          {job.status !== "published" && (
            <p className="mt-4 font-mono text-xs text-alert">Lowongan ini sudah ditutup.</p>
          )}
        </Card>

        {/* Aksi pekerja */}
        {!isOwner && user && myRole === "worker" && job.status === "published" && (
          <Card className="mt-4">
            {myApp ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm">
                  Status lamaran Anda: <span className="font-mono">{myApp.status}</span>
                </p>
                {myApp.agreement && (
                  <Link
                    href={`/kesepakatan/${myApp.agreement.id}`}
                    className="text-sm text-stamp-blue underline"
                  >
                    Lihat kesepakatan
                  </Link>
                )}
              </div>
            ) : (
              <div className="flex flex-wrap gap-3">
                <form action={lamarLowongan}>
                  <input type="hidden" name="job_id" value={job.id} />
                  <Button type="submit">Lamar Pekerjaan Ini</Button>
                </form>
                <form action={mulaiPercakapan}>
                  <input type="hidden" name="worker_id" value={user.id} />
                  <input type="hidden" name="employer_id" value={job.employer_id} />
                  <input type="hidden" name="job_id" value={job.id} />
                  <Button type="submit" variant="outline">
                    Tanya Dulu
                  </Button>
                </form>
              </div>
            )}
          </Card>
        )}

        {!user && (
          <Card className="mt-4">
            <Link href="/masuk" className="text-stamp-blue underline">
              Masuk
            </Link>{" "}
            atau{" "}
            <Link href="/daftar" className="text-stamp-blue underline">
              daftar
            </Link>{" "}
            untuk melamar pekerjaan ini.
          </Card>
        )}

        {/* Panel pemilik lowongan */}
        {isOwner && (
          <section className="mt-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-semibold">
                Pelamar ({applications?.length ?? 0})
              </h2>
              {job.status === "published" && (
                <form action={tutupLowongan}>
                  <input type="hidden" name="job_id" value={job.id} />
                  <Button type="submit" variant="danger">
                    Tutup Lowongan
                  </Button>
                </form>
              )}
            </div>
            <div className="mt-3 space-y-3">
              {(applications ?? []).map((a) => (
                <Card key={a.id} className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-display font-semibold">{a.worker?.full_name}</p>
                    <p className="font-mono text-xs text-ink/60">
                      status: {a.status} · melamar {tanggal(a.created_at)}
                    </p>
                  </div>
                  {a.status === "applied" && (
                    <div className="flex flex-wrap items-center gap-2">
                      <form action={terimaLamaran} className="flex items-center gap-2">
                        <input type="hidden" name="application_id" value={a.id} />
                        <input type="hidden" name="job_id" value={job.id} />
                        <Input
                          name="agreed_wage"
                          type="number"
                          min={0}
                          step={5000}
                          defaultValue={job.wage_offered}
                          aria-label="Upah disepakati per hari"
                          className="w-32"
                        />
                        <Button type="submit">Terima &amp; Buat Kesepakatan</Button>
                      </form>
                      <form action={tolakLamaran}>
                        <input type="hidden" name="application_id" value={a.id} />
                        <input type="hidden" name="job_id" value={job.id} />
                        <Button type="submit" variant="outline">
                          Tolak
                        </Button>
                      </form>
                    </div>
                  )}
                  {a.agreement && (
                    <Link
                      href={`/kesepakatan/${a.agreement.id}`}
                      className="text-sm text-stamp-blue underline"
                    >
                      Lihat kesepakatan
                    </Link>
                  )}
                </Card>
              ))}
              {!applications?.length && (
                <Card>Belum ada pelamar. Bagikan tautan lowongan ini agar cepat terisi.</Card>
              )}
            </div>
          </section>
        )}
      </main>
    </>
  );
}
