import { redirect } from "next/navigation";
import AppShell from "@/components/AppShell";
import LamaranBoard from "@/components/LamaranBoard";
import Reveal from "@/components/Reveal";
import { Note } from "@/components/ui";
import { apiFetch, getMe, inisialDariNama, type Application } from "@/lib/api";

export const metadata = { title: "Lamaran — JAGA" };

export default async function LamaranPage({
  searchParams,
}: {
  searchParams: { sukses?: string };
}) {
  const me = await getMe();
  if (!me) redirect("/masuk");
  if (me.role === "employer") redirect("/pemberi");

  const res = await apiFetch<Application[]>("/api/applications/mine");
  const lamaran = res.ok ? res.data : [];
  const nama = me.full_name ?? "Pekerja";

  return (
    <AppShell
      peran="pekerja"
      profil={{ inisial: inisialDariNama(nama), nama, sub: `${lamaran.length} lamaran` }}
    >
      <div className="mx-auto max-w-3xl px-4 py-8 lg:px-8">
        <Reveal>
          <p className="font-mono text-sm tracking-widest text-stamp-blue">LAMARAN</p>
          <h1 className="mt-1 font-display text-3xl font-bold">Lamaran Anda</h1>
          <p className="mt-1 text-ink/70">
            Pantau setiap tahap — dari dilamar sampai distempel selesai.
          </p>
        </Reveal>
        <Note message={searchParams.sukses} tone="success" />
        {!res.ok && <Note message={res.error} />}
        <div className="mt-6">
          <LamaranBoard lamaran={lamaran} />
        </div>
      </div>
    </AppShell>
  );
}
