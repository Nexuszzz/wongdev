import Link from "next/link";
import { redirect } from "next/navigation";
import AppShell from "@/components/AppShell";
import Reveal from "@/components/Reveal";
import { Note } from "@/components/ui";
import { apiFetch, getMe, inisialDariNama, type Conversation } from "@/lib/api";

export const metadata = { title: "Pesan — JAGA" };

export default async function PesanPage({
  searchParams,
}: {
  searchParams: { peran?: string; error?: string };
}) {
  const me = await getMe();
  if (!me) redirect("/masuk");

  const peran: "pekerja" | "pemberi" =
    me.role === "employer" || searchParams.peran === "pemberi" ? "pemberi" : "pekerja";
  const res = await apiFetch<Conversation[]>("/api/conversations");
  const convs = res.ok ? res.data : [];
  const nama = me.full_name ?? (peran === "pemberi" ? "Pemberi Kerja" : "Pekerja");

  return (
    <AppShell
      peran={peran}
      profil={{ inisial: inisialDariNama(nama), nama, sub: "Pesan" }}
    >
      <div className="mx-auto max-w-3xl px-4 py-8 lg:px-8">
        <Reveal>
          <p className="font-mono text-sm tracking-widest text-stamp-blue">PESAN</p>
          <h1 className="mt-1 font-display text-3xl font-bold">Kotak Masuk</h1>
        </Reveal>
        <Note message={searchParams.error} />
        <div className="mt-6 space-y-2">
          {convs.map((c) => {
            const lawan =
              me.id === c.employer_id ? c.worker_name : c.employer_name;
            return (
              <Link
                key={c.id}
                href={`/pesan/${c.id}`}
                className="card-elev flex items-center gap-4 p-4 transition-transform hover:-translate-y-0.5"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-md bg-ink font-display text-sm font-bold text-paper">
                  {(lawan ?? "?").charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-display font-semibold">{lawan}</p>
                  <p className="truncate text-sm text-ink/60">
                    {c.job_title ? `Terkait: ${c.job_title}` : "Percakapan"}
                    {"last_message" in c && (c as { last_message?: string }).last_message
                      ? ` · ${(c as { last_message?: string }).last_message}`
                      : ""}
                  </p>
                </div>
              </Link>
            );
          })}
          {!convs.length && (
            <div className="rounded-lg border border-dashed border-ink/25 bg-white p-8 text-center">
              <p className="font-display font-semibold">Belum ada percakapan</p>
              <p className="mt-1 text-sm text-ink/60">
                Mulai dari detail lowongan — tombol &quot;Tanya Dulu&quot; membuka chat dengan pemberi kerja.
              </p>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
