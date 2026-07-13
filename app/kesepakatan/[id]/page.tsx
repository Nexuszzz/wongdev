import AppShell from "@/components/AppShell";
import BackButton from "@/components/BackButton";
import KesepakatanDemo from "@/components/KesepakatanDemo";

export const metadata = { title: "Kesepakatan — JAGA" };

// Detail kesepakatan — shell mengikuti peran yang membuka.
export default function KesepakatanPage({
  searchParams,
}: {
  searchParams: { status?: string; peran?: string };
}) {
  const peran = searchParams.peran === "pemberi" ? "pemberi" : "pekerja";
  return (
    <AppShell peran={peran}>
      <div className="mx-auto max-w-2xl px-4 py-8 lg:px-8">
        <BackButton
          fallback={peran === "pemberi" ? "/pemberi" : "/pekerja/buku-kerja"}
          label="Kembali"
        />
        <div className="mt-4">
          <KesepakatanDemo mulaiSelesai={searchParams.status === "selesai"} />
        </div>
      </div>
    </AppShell>
  );
}
