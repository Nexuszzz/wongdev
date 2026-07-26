import AppShell from "@/components/AppShell";
import Reveal from "@/components/Reveal";
import SettingsPanel from "@/components/SettingsPanel";
import { requireUser } from "@/lib/require-user";
import { inisialDariNama } from "@/lib/api";

export const metadata = { title: "Pengaturan — JAGA" };

export default async function PengaturanPage({
  searchParams,
}: {
  searchParams: { peran?: string; error?: string; sukses?: string };
}) {
  const me = await requireUser({ needProfile: false });
  const peran: "pekerja" | "pemberi" =
    me.role === "employer" || searchParams.peran === "pemberi" ? "pemberi" : "pekerja";
  const nama = me.full_name ?? "Pengguna";
  const categories = (me.categories ?? []).map((c) => c.category);

  return (
    <AppShell
      peran={peran}
      profil={{ inisial: inisialDariNama(nama), nama, sub: "Pengaturan" }}
    >
      <div className="mx-auto max-w-4xl px-4 py-10 lg:px-8">
        <Reveal>
          <p className="font-mono text-sm tracking-widest text-stamp-blue">PENGATURAN</p>
          <h1 className="mt-1 font-display text-3xl font-bold">Kelola Akun Anda</h1>
          <p className="mt-1 text-sm text-ink/60">
            {me.full_name}
            {me.email ? ` · ${me.email}` : ""}
          </p>
        </Reveal>
        <div className="mt-8">
          <SettingsPanel
            error={searchParams.error}
            sukses={searchParams.sukses}
            initial={{
              full_name: me.full_name ?? "",
              phone: me.phone ?? "",
              location_text: me.location_text ?? "",
              email: me.email ?? "",
              role: me.role ?? "worker",
              verified_status: me.verified_status ?? "unverified",
              categories,
              has_google: Boolean((me as { has_google?: boolean }).has_google),
            }}
          />
        </div>
      </div>
    </AppShell>
  );
}
