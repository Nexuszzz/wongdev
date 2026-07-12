import Link from "next/link";
import { redirect } from "next/navigation";
import Header from "@/components/Header";
import { Card, Note } from "@/components/ui";
import { createClient } from "@/lib/supabase/server";

export default async function PesanPage({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/masuk");

  const { data: convs } = await supabase
    .from("conversations")
    .select(
      "id, employer:profiles!conversations_employer_id_fkey(id, full_name), worker:profiles!conversations_worker_id_fkey(id, full_name), job:jobs(title)"
    )
    .or(`employer_id.eq.${user.id},worker_id.eq.${user.id}`);

  return (
    <>
      <Header />
      <main className="mx-auto max-w-2xl px-4 py-8">
        <h1 className="font-display text-2xl font-bold">Pesan</h1>
        <Note message={searchParams.error} />
        <div className="mt-4 space-y-3">
          {(convs ?? []).map((c: any) => {
            const other = c.employer?.id === user.id ? c.worker : c.employer;
            return (
              <Link key={c.id} href={`/pesan/${c.id}`} className="block">
                <Card className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-display font-semibold">{other?.full_name ?? "Pengguna"}</p>
                  {c.job?.title && <p className="text-sm text-ink/60">{c.job.title}</p>}
                </Card>
              </Link>
            );
          })}
          {!convs?.length && (
            <Card>
              Belum ada percakapan. Buka sebuah{" "}
              <Link href="/lowongan" className="text-stamp-blue underline">
                lowongan
              </Link>{" "}
              lalu pilih “Tanya Dulu” untuk memulai.
            </Card>
          )}
        </div>
      </main>
    </>
  );
}
