import AppShell from "@/components/AppShell";
import BackButton from "@/components/BackButton";
import KesepakatanDemo from "@/components/KesepakatanDemo";

export const metadata = { title: "Kesepakatan — JAGA" };

// Detail kesepakatan — tetap di dalam app shell dengan tombol kembali.
export default function KesepakatanPage({
  searchParams,
}: {
  searchParams: { status?: string };
}) {
  return (
    <AppShell peran="pekerja">
      <div className="mx-auto max-w-2xl px-4 py-8 lg:px-8">
        <BackButton fallback="/pekerja/buku-kerja" label="Kembali" />
        <div className="mt-4">
          <KesepakatanDemo mulaiSelesai={searchParams.status === "selesai"} />
        </div>
      </div>
    </AppShell>
  );
}
