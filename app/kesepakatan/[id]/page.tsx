import Link from "next/link";
import AppShell from "@/components/AppShell";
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
        <Link
          href="/pekerja/buku-kerja"
          className="group inline-flex items-center gap-2 text-sm font-medium text-ink/60 transition-colors hover:text-stamp-blue"
        >
          <span className="inline-block transition-transform duration-150 group-hover:-translate-x-0.5">
            ←
          </span>
          Kembali ke Buku Kerja
        </Link>
        <div className="mt-4">
          <KesepakatanDemo mulaiSelesai={searchParams.status === "selesai"} />
        </div>
      </div>
    </AppShell>
  );
}
