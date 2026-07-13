import Header from "@/components/Header";
import Reveal from "@/components/Reveal";
import SettingsPanel from "@/components/SettingsPanel";

export default function PengaturanPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-4xl px-4 py-10">
        <Reveal>
          <p className="font-mono text-sm tracking-widest text-stamp-blue">PENGATURAN</p>
          <h1 className="mt-1 font-display text-3xl font-bold">Kelola Akun Anda</h1>
        </Reveal>
        <div className="mt-8">
          <SettingsPanel />
        </div>
      </main>
    </>
  );
}
