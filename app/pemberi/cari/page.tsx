import AppShell from "@/components/AppShell";
import Reveal from "@/components/Reveal";
import WorkerSearch from "@/components/WorkerSearch";
import { apiFetch, inisialDariNama, type WorkerPublic } from "@/lib/api";
import { requireUser } from "@/lib/require-user";

export const metadata = { title: "Cari Pekerja — JAGA" };

export default async function CariPekerjaPage() {
  const me = await requireUser({ role: "employer" });

  const res = await apiFetch<WorkerPublic[]>("/api/workers");
  const workers = res.ok ? res.data : [];
  const nama = me.full_name ?? "Pemberi Kerja";

  return (
    <AppShell
      peran="pemberi"
      profil={{ inisial: inisialDariNama(nama), nama, sub: "Cari pekerja aktif" }}
    >
      <div className="mx-auto max-w-3xl px-4 py-8 lg:px-8">
        <Reveal>
          <p className="font-mono text-sm tracking-widest text-stamp-blue">CARI PEKERJA</p>
          <h1 className="mt-1 font-display text-3xl font-bold">Temukan Pekerja Aktif</h1>
          <p className="mt-1 text-ink/70">
            Lihat jejak buku kerja, buka profil, atau hubungi langsung lewat pesan.
          </p>
          {!res.ok && (
            <p className="mt-3 text-sm text-alert" role="alert">
              {res.error}
            </p>
          )}
        </Reveal>
        <div className="mt-6">
          <WorkerSearch workers={workers} employerId={me.id} />
        </div>
      </div>
    </AppShell>
  );
}
