import Link from "next/link";
import { redirect } from "next/navigation";
import Header from "@/components/Header";
import { PassbookEntry } from "@/components/PassbookEntry";
import { Card } from "@/components/ui";
import { rupiah, tanggal } from "@/lib/format";
import { KATEGORI } from "@/lib/wage";
import { createClient } from "@/lib/supabase/server";

const STATUS_LABEL: Record<string, string> = {
  applied: "Menunggu jawaban",
  contacted: "Dihubungi",
  agreed: "Disepakati",
  rejected: "Ditolak",
  completed: "Selesai",
};

export default async function DasborPage() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/masuk");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();
  if (!profile?.role) redirect("/onboarding");

  if (profile.role === "employer") {
    const { data: jobs } = await supabase
      .from("jobs")
      .select("*, applications(count)")
      .eq("employer_id", user.id)
      .order("created_at", { ascending: false });

    return (
      <>
        <Header />
        <main className="mx-auto max-w-5xl px-4 py-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="font-display text-2xl font-bold">Dasbor Pemberi Kerja</h1>
            <Link
              href="/lowongan/baru"
              className="rounded-md bg-stamp-blue px-4 py-2 text-sm font-medium text-white transition-transform duration-150 hover:-translate-y-0.5"
            >
              Pasang Lowongan
            </Link>
          </div>
          <div className="mt-6 space-y-3">
            {(jobs ?? []).map((j) => (
              <Card key={j.id} className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <Link
                    href={`/lowongan/${j.id}`}
                    className="font-display font-semibold text-stamp-blue hover:underline"
                  >
                    {j.title}
                  </Link>
                  <p className="text-sm text-ink/70">
                    {KATEGORI[j.category]?.label ?? j.category} ·{" "}
                    {j.applications?.[0]?.count ?? 0} pelamar ·{" "}
                    {j.status === "published" ? "tayang" : "ditutup"}
                  </p>
                </div>
                <p className="font-mono text-lg font-bold text-upah-gold">
                  {rupiah(j.wage_offered)}/hari
                </p>
              </Card>
            ))}
            {!jobs?.length && (
              <Card>
                Belum ada lowongan.{" "}
                <Link href="/lowongan/baru" className="text-stamp-blue underline">
                  Pasang lowongan pertama Anda
                </Link>{" "}
                untuk mulai menerima pelamar.
              </Card>
            )}
          </div>
        </main>
      </>
    );
  }

  // Pekerja
  const { data: apps } = await supabase
    .from("applications")
    .select(
      "*, job:jobs(id, title, category, wage_offered, employer:profiles(full_name)), agreement:agreements(*)"
    )
    .eq("worker_id", user.id)
    .order("created_at", { ascending: false });

  const semua = apps ?? [];
  const bukuKerja = semua.filter((a) => a.agreement);
  const lamaran = semua.filter((a) => !a.agreement);

  return (
    <>
      <Header />
      <main className="mx-auto max-w-5xl px-4 py-8">
        <h1 className="font-display text-2xl font-bold">Buku Kerja {profile.full_name}</h1>
        <p className="mt-1 text-sm text-ink/70">
          Setiap pekerjaan selesai tercatat permanen di sini — bukti kerja Anda yang sah.
        </p>

        <section className="mt-6 space-y-3">
          {bukuKerja.map((a) => (
            <Link key={a.id} href={`/kesepakatan/${a.agreement.id}`} className="block">
              <PassbookEntry
                code={a.agreement.agreement_code}
                title={a.job?.title ?? "-"}
                party={a.job?.employer?.full_name ?? "-"}
                date={tanggal(a.agreement.start_date ?? a.agreement.created_at)}
                wage={rupiah(a.agreement.agreed_wage)}
                status={a.agreement.status}
              />
            </Link>
          ))}
          {!bukuKerja.length && (
            <Card>
              Buku kerja Anda masih kosong.{" "}
              <Link href="/lowongan" className="text-stamp-blue underline">
                Lamar lowongan pertama Anda
              </Link>{" "}
              — begitu disepakati, entri pertama tercatat di sini.
            </Card>
          )}
        </section>

        {lamaran.length > 0 && (
          <section className="mt-10">
            <h2 className="font-display text-xl font-semibold">Lamaran Berjalan</h2>
            <div className="mt-3 space-y-3">
              {lamaran.map((a) => (
                <Card key={a.id} className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <Link
                      href={`/lowongan/${a.job?.id}`}
                      className="font-display font-semibold text-stamp-blue hover:underline"
                    >
                      {a.job?.title}
                    </Link>
                    <p className="text-sm text-ink/70">{a.job?.employer?.full_name}</p>
                  </div>
                  <span className="font-mono text-xs text-ink/70">
                    {STATUS_LABEL[a.status] ?? a.status}
                  </span>
                </Card>
              ))}
            </div>
          </section>
        )}
      </main>
    </>
  );
}
