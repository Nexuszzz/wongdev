import Link from "next/link";
import { notFound } from "next/navigation";
import AppShell from "@/components/AppShell";
import BackButton from "@/components/BackButton";
import { mulaiPercakapan, laporkanUser } from "@/app/actions";
import { Button, Card, Field, Note, Textarea } from "@/components/ui";
import { apiFetch, getMe, inisialDariNama, type WorkerPublic } from "@/lib/api";
import { rupiah, tanggal } from "@/lib/format";
import { KATEGORI } from "@/lib/wage";

export default async function ProfilPekerjaPublicPage({
  params,
  searchParams,
}: {
  params: { id: string };
  searchParams: { error?: string; sukses?: string };
}) {
  const me = await getMe();
  type Jejak = {
    id?: string;
    agreement_code: string;
    title: string;
    date: string;
    wage: number;
    status?: string;
    employer_name?: string;
  };
  const res = await apiFetch<WorkerPublic & { rating_count?: number; jejak: Jejak[] }>(
    `/api/workers/${params.id}`
  );
  if (!res.ok) notFound();
  const w = res.data;
  const jejak: Jejak[] = w.jejak ?? [];

  const isEmployer = me?.role === "employer";
  const peran: "pekerja" | "pemberi" = isEmployer ? "pemberi" : "pekerja";
  const namaMe = me?.full_name ?? (isEmployer ? "Pemberi Kerja" : "Pekerja");

  return (
    <AppShell
      peran={peran}
      profil={{
        inisial: inisialDariNama(namaMe),
        nama: namaMe,
        sub: "Profil pekerja",
      }}
    >
      <div className="mx-auto max-w-2xl px-4 py-8 lg:px-8">
        <BackButton fallback={isEmployer ? "/pemberi/cari" : "/pekerja"} label="Kembali" />
        <Note message={searchParams.error} />
        <Note message={searchParams.sukses} tone="success" />

        <Card className="mt-4">
          <div className="flex items-start gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-md bg-ink font-display text-2xl font-bold text-paper">
              {inisialDariNama(w.full_name)}
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold">{w.full_name}</h1>
              <p className="font-mono text-sm text-ink/60">
                {w.entry_count} entri selesai
                {w.rating_avg != null ? ` · ★ ${w.rating_avg}` : ""}
                {w.location_text ? ` · ${w.location_text}` : ""}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {(w.categories ?? []).map((c) => (
                  <span
                    key={c}
                    className="rounded-full border border-ink/15 px-2 py-0.5 font-mono text-[11px] text-ink/60"
                  >
                    {KATEGORI[c]?.label ?? c}
                  </span>
                ))}
              </div>
              {w.verified_status === "verified" && (
                <p className="mt-2 font-mono text-xs text-stamp-red">TERVERIFIKASI</p>
              )}
            </div>
          </div>

          {isEmployer && me && (
            <form action={mulaiPercakapan} className="mt-4">
              <input type="hidden" name="employer_id" value={me.id} />
              <input type="hidden" name="worker_id" value={w.id} />
              <Button type="submit">Hubungi pekerja</Button>
            </form>
          )}
        </Card>

        <h2 className="mt-8 font-display text-lg font-semibold">Jejak buku kerja</h2>
        <ul className="mt-3 space-y-2">
          {jejak.map((j) => (
            <li key={j.agreement_code + j.title} className="card-elev p-4 text-sm">
              <p className="font-mono text-[11px] text-ink/50">{j.agreement_code}</p>
              <p className="font-display font-semibold">{j.title}</p>
              <p className="text-ink/60">
                {j.employer_name ? `${j.employer_name} · ` : ""}
                {tanggal(j.date)} ·{" "}
                <span className="font-mono text-upah-gold">{rupiah(j.wage)}</span>
              </p>
            </li>
          ))}
          {!jejak.length && (
            <li className="text-sm text-ink/60">Belum ada entri tercatat.</li>
          )}
        </ul>

        {me && me.id !== w.id && (
          <Card className="mt-8">
            <h2 className="font-display font-semibold">Laporkan profil</h2>
            <form action={laporkanUser} className="mt-3 space-y-3">
              <input type="hidden" name="reported_profile_id" value={w.id} />
              <input type="hidden" name="back" value={`/pekerja/profil/${w.id}`} />
              <Field label="Alasan">
                <Textarea name="reason" required rows={3} />
              </Field>
              <Button type="submit" variant="outline">
                Kirim laporan
              </Button>
            </form>
          </Card>
        )}
      </div>
    </AppShell>
  );
}
