import Header from "@/components/Header";
import KesepakatanDemo from "@/components/KesepakatanDemo";

// Mode demo: satu kesepakatan contoh, interaktif tanpa backend.
export default function KesepakatanPage({
  searchParams,
}: {
  searchParams: { status?: string };
}) {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-2xl px-4 py-8">
        <KesepakatanDemo mulaiSelesai={searchParams.status === "selesai"} />
      </main>
    </>
  );
}
