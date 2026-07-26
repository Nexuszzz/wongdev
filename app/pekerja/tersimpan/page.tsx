import Link from "next/link";
import AppShell from "@/components/AppShell";
import Reveal from "@/components/Reveal";
import { hapusSimpananForm } from "@/app/actions";
import { Button, Note } from "@/components/ui";
import { apiFetch, inisialDariNama, type Job } from "@/lib/api";
import { requireUser } from "@/lib/require-user";
import { rupiah } from "@/lib/format";
import { KATEGORI } from "@/lib/wage";

export const metadata = { title: "Tersimpan — JAGA" };

export default async function TersimpanPage({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  const me = await requireUser({ role: "worker" });
  const res = await apiFetch<Job[]>("/api/saved");
  const jobs = res.ok ? res.data : [];
  const nama = me.full_name ?? "Pekerja";

  return (
    <AppShell
      peran="pekerja"
      profil={{ inisial: inisialDariNama(nama), nama, sub: "Tersimpan" }}
    >
      <div className="mx-auto max-w-3xl px-4 py-8 lg:px-8">
        <Reveal>
          <p className="font-mono text-sm tracking-widest text-stamp-blue">TERSIMPAN</p>
          <h1 className="mt-1 font-display text-3xl font-bold">Lowongan Tersimpan</h1>
          <p className="mt-1 text-ink/70">Lowongan yang Anda tandai ★ — tersimpan di akun.</p>
        </Reveal>
        <Note message={searchParams.error} />
        {!res.ok && <Note message={res.error} />}

        <ul className="mt-6 space-y-3">
          {jobs.map((j) => (
            <li key={j.id} className="card-elev flex flex-wrap items-center gap-4 p-4">
              <div className="min-w-0 flex-1">
                <Link
                  href={`/lowongan/${j.id}`}
                  className="font-display font-semibold hover:text-stamp-blue hover:underline"
                >
                  {j.title}
                </Link>
                <p className="mt-0.5 text-sm text-ink/70">
                  {j.employer_name}
                  {j.location_text ? ` · ${j.location_text}` : ""}
                </p>
                <span className="mt-1.5 inline-block rounded-full border border-ink/15 px-2 py-0.5 font-mono text-[11px] text-ink/60">
                  {KATEGORI[j.category]?.label ?? j.category}
                </span>
              </div>
              <p className="font-mono text-lg font-bold text-upah-gold">
                {rupiah(j.wage_offered)}
                <span className="text-xs font-normal text-ink/50">/hari</span>
              </p>
              <form action={hapusSimpananForm}>
                <input type="hidden" name="job_id" value={j.id} />
                <Button type="submit" variant="outline">
                  Hapus
                </Button>
              </form>
            </li>
          ))}
        </ul>

        {!jobs.length && res.ok && (
          <div className="mt-6 rounded-lg border border-dashed border-ink/25 bg-white p-8 text-center">
            <p className="font-display font-semibold">Belum ada yang tersimpan</p>
            <p className="mt-1 text-sm text-ink/60">
              Di beranda pekerja, tekan ★ pada lowongan untuk menyimpan.
            </p>
            <Link href="/pekerja" className="mt-4 inline-block font-mono text-sm text-stamp-blue hover:underline">
              Cari lowongan →
            </Link>
          </div>
        )}
      </div>
    </AppShell>
  );
}
