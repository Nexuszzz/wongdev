import { notFound, redirect } from "next/navigation";
import Header from "@/components/Header";
import StampBadge from "@/components/StampBadge";
import { kirimPenilaian, tandaiSelesai } from "@/app/actions";
import { Button, Card, Field, Note, Select, Textarea } from "@/components/ui";
import { rupiah, tanggal } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export default async function KesepakatanPage({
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
  if (!user) redirect("/masuk");

  const { data: ag } = await supabase
    .from("agreements")
    .select(
      "*, application:applications(*, worker:profiles(id, full_name), job:jobs(*, employer:profiles(id, full_name)))"
    )
    .eq("id", params.id)
    .single();
  if (!ag) notFound();

  const worker = ag.application.worker;
  const job = ag.application.job;
  const employer = job.employer;
  const isEmployer = user.id === employer.id;
  const other = isEmployer ? worker : employer;

  const { data: myRating } = await supabase
    .from("ratings")
    .select("id, score")
    .eq("agreement_id", ag.id)
    .eq("rater_id", user.id)
    .maybeSingle();

  return (
    <>
      <Header />
      <main className="mx-auto max-w-2xl px-4 py-8">
        <Note message={searchParams.error} />
        <Note message={searchParams.sukses} tone="success" />

        {/* Dokumen kesepakatan bergaya passbook */}
        <div className="serrated-left relative rounded-r-lg border border-ink/15 bg-white py-6 pl-10 pr-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="font-mono text-sm tracking-wide text-ink/60">{ag.agreement_code}</p>
              <h1 className="mt-1 font-display text-2xl font-bold">{job.title}</h1>
            </div>
            {ag.status === "completed" && <StampBadge label="SELESAI · SAH" />}
            {ag.status === "ongoing" && (
              <span className="border border-stamp-blue px-2 py-0.5 font-mono text-xs text-stamp-blue">
                BERJALAN
              </span>
            )}
          </div>

          <dl className="mt-6 space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-ink/60">Pekerja</dt>
              <dd className="font-medium">{worker.full_name}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-ink/60">Pemberi kerja</dt>
              <dd className="font-medium">{employer.full_name}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-ink/60">Mulai</dt>
              <dd className="font-mono">{tanggal(ag.start_date)}</dd>
            </div>
            <div className="flex items-center justify-between gap-4 border-t border-dashed border-ink/20 pt-3">
              <dt className="text-ink/60">Upah disepakati</dt>
              <dd className="font-mono text-xl font-bold text-upah-gold">
                {rupiah(ag.agreed_wage)}/hari
              </dd>
            </div>
          </dl>
        </div>

        {ag.status === "ongoing" && isEmployer && (
          <Card className="mt-4">
            <p className="text-sm">
              Pekerjaan sudah selesai? Stempel entri ini agar tercatat permanen di buku kerja{" "}
              {worker.full_name}.
            </p>
            <form action={tandaiSelesai} className="mt-3">
              <input type="hidden" name="agreement_id" value={ag.id} />
              <input type="hidden" name="application_id" value={ag.application.id} />
              <Button type="submit">Tandai Selesai</Button>
            </form>
          </Card>
        )}

        {ag.status === "completed" && !myRating && (
          <Card className="mt-4">
            <h2 className="font-display font-semibold">Nilai {other.full_name}</h2>
            <form action={kirimPenilaian} className="mt-3 space-y-3">
              <input type="hidden" name="agreement_id" value={ag.id} />
              <input type="hidden" name="ratee_id" value={other.id} />
              <Field label="Nilai (1 = buruk, 5 = sangat baik)">
                <Select name="score" defaultValue="5" required>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Komentar (opsional)">
                <Textarea name="comment" rows={3} />
              </Field>
              <Button type="submit">Kirim Penilaian</Button>
            </form>
          </Card>
        )}

        {ag.status === "completed" && myRating && (
          <p className="mt-4 text-sm text-ink/70">
            Penilaian Anda ({myRating.score}/5) sudah tercatat untuk kesepakatan ini.
          </p>
        )}
      </main>
    </>
  );
}
