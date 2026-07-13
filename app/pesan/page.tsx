import AppShell from "@/components/AppShell";
import Inbox from "@/components/Inbox";
import Reveal from "@/components/Reveal";

export const metadata = { title: "Pesan — JAGA" };

export default function PesanPage({
  searchParams,
}: {
  searchParams: { peran?: string };
}) {
  const peran = searchParams.peran === "pemberi" ? "pemberi" : "pekerja";
  return (
    <AppShell peran={peran}>
      <div className="mx-auto max-w-5xl px-4 py-8 lg:px-8">
        <Reveal>
          <p className="font-mono text-sm tracking-widest text-stamp-blue">PESAN</p>
          <h1 className="mt-1 font-display text-3xl font-bold">Kotak Masuk</h1>
        </Reveal>
        <div className="mt-6">
          <Inbox />
        </div>
      </div>
    </AppShell>
  );
}
