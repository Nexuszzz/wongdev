import AppShell from "@/components/AppShell";
import Reveal from "@/components/Reveal";
import WorkerSearch from "@/components/WorkerSearch";

export const metadata = { title: "Cari Pekerja — JAGA" };

export default function CariPekerjaPage() {
  return (
    <AppShell peran="pemberi">
      <div className="mx-auto max-w-3xl px-4 py-8 lg:px-8">
        <Reveal>
          <p className="font-mono text-sm tracking-widest text-stamp-blue">CARI PEKERJA</p>
          <h1 className="mt-1 font-display text-3xl font-bold">Temukan Pekerja Tepercaya</h1>
          <p className="mt-1 text-ink/70">
            Lihat jejak buku kerja dan penilaian sebelum menghubungi — rekrut dengan bukti,
            bukan tebakan.
          </p>
        </Reveal>
        <div className="mt-6">
          <WorkerSearch />
        </div>
      </div>
    </AppShell>
  );
}
