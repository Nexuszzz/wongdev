import Link from "next/link";
import Header from "@/components/Header";
import { Card } from "@/components/ui";
import { DEMO_CHATS } from "@/lib/demo";

export default function PesanPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="font-display text-2xl font-bold">Pesan</h1>
        <div className="mt-4 space-y-3">
          {DEMO_CHATS.map((c) => (
            <Link key={c.id} href={`/pesan/${c.id}`} className="block">
              <Card className="flex flex-wrap items-center justify-between gap-3 transition-transform duration-150 hover:-translate-y-0.5">
                <div>
                  <p className="font-display font-semibold">{c.nama}</p>
                  <p className="mt-0.5 text-sm text-ink/60">
                    {c.pesan[c.pesan.length - 1].isi}
                  </p>
                </div>
                <p className="font-mono text-xs text-ink/50">{c.terkait}</p>
              </Card>
            </Link>
          ))}
        </div>
      </main>
    </>
  );
}
