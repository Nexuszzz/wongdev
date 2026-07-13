import AppShell from "@/components/AppShell";
import Reveal from "@/components/Reveal";
import SavedJobs from "@/components/SavedJobs";

export const metadata = { title: "Tersimpan — JAGA" };

export default function TersimpanPage() {
  return (
    <AppShell peran="pekerja">
      <div className="mx-auto max-w-3xl px-4 py-8 lg:px-8">
        <Reveal>
          <p className="font-mono text-sm tracking-widest text-stamp-blue">TERSIMPAN</p>
          <h1 className="mt-1 font-display text-3xl font-bold">Lowongan Tersimpan</h1>
          <p className="mt-1 text-ink/70">
            Lowongan yang Anda tandai — lamar sebelum terisi orang lain.
          </p>
        </Reveal>
        <div className="mt-6">
          <SavedJobs />
        </div>
      </div>
    </AppShell>
  );
}
