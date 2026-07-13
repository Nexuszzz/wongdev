import AppShell from "@/components/AppShell";
import LamaranBoard from "@/components/LamaranBoard";
import Reveal from "@/components/Reveal";

export const metadata = { title: "Lamaran — JAGA" };

export default function LamaranPage() {
  return (
    <AppShell peran="pekerja">
      <div className="mx-auto max-w-3xl px-4 py-8 lg:px-8">
        <Reveal>
          <p className="font-mono text-sm tracking-widest text-stamp-blue">LAMARAN</p>
          <h1 className="mt-1 font-display text-3xl font-bold">Lamaran Anda</h1>
          <p className="mt-1 text-ink/70">
            Pantau setiap tahap — dari dilamar sampai distempel selesai.
          </p>
        </Reveal>
        <div className="mt-6">
          <LamaranBoard />
        </div>
      </div>
    </AppShell>
  );
}
