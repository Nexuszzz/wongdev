import AppShell from "@/components/AppShell";
import Reveal from "@/components/Reveal";
import SettingsPanel from "@/components/SettingsPanel";

export const metadata = { title: "Pengaturan — JAGA" };

export default function PengaturanPage() {
  return (
    <AppShell peran="pekerja">
      <div className="mx-auto max-w-4xl px-4 py-10 lg:px-8">
        <Reveal>
          <p className="font-mono text-sm tracking-widest text-stamp-blue">PENGATURAN</p>
          <h1 className="mt-1 font-display text-3xl font-bold">Kelola Akun Anda</h1>
        </Reveal>
        <div className="mt-8">
          <SettingsPanel />
        </div>
      </div>
    </AppShell>
  );
}
