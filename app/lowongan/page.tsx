import Link from "next/link";
import Header from "@/components/Header";
import { Button, Card, Input, Select } from "@/components/ui";
import { rupiah } from "@/lib/format";
import { KATEGORI } from "@/lib/wage";
import { createClient } from "@/lib/supabase/server";

export default async function LowonganPage({
  searchParams,
}: {
  searchParams: { kategori?: string; upah_min?: string };
}) {
  const supabase = createClient();
  let q = supabase
    .from("jobs")
    .select("*, employer:profiles(full_name)")
    .eq("status", "published")
    .order("created_at", { ascending: false });
  if (searchParams.kategori) q = q.eq("category", searchParams.kategori);
  const upahMin = parseInt(searchParams.upah_min ?? "", 10);
  if (!isNaN(upahMin)) q = q.gte("wage_offered", upahMin);
  const { data: jobs } = await q;

  return (
    <>
      <Header />
      <main className="mx-auto max-w-5xl px-4 py-8">
        <h1 className="font-display text-2xl font-bold">Cari Pekerjaan</h1>

        <form method="GET" className="mt-4 flex flex-wrap items-end gap-3">
          <label className="block">
            <span className="mb-1 block text-sm font-medium">Kategori</span>
            <Select name="kategori" defaultValue={searchParams.kategori ?? ""} className="w-52">
              <option value="">Semua kategori</option>
              {Object.entries(KATEGORI).map(([key, k]) => (
                <option key={key} value={key}>
                  {k.label}
                </option>
              ))}
            </Select>
          </label>
          <label className="block">
            <span className="mb-1 block text-sm font-medium">Upah minimum/hari</span>
            <Input
              name="upah_min"
              type="number"
              min={0}
              step={5000}
              defaultValue={searchParams.upah_min ?? ""}
              className="w-40"
            />
          </label>
          <Button type="submit" variant="outline">
            Terapkan Filter
          </Button>
        </form>

        <div className="mt-6 space-y-3">
          {(jobs ?? []).map((j) => (
            <Card key={j.id} className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <Link
                  href={`/lowongan/${j.id}`}
                  className="font-display text-lg font-semibold text-stamp-blue hover:underline"
                >
                  {j.title}
                </Link>
                <p className="text-sm text-ink/70">
                  {KATEGORI[j.category]?.label ?? j.category} · {j.employer?.full_name}
                </p>
              </div>
              <p className="font-mono text-lg font-bold text-upah-gold">
                {rupiah(j.wage_offered)}/hari
              </p>
            </Card>
          ))}
          {!jobs?.length && (
            <Card>
              Tidak ada lowongan yang cocok dengan filter ini. Longgarkan filter, atau kembali
              lagi nanti — lowongan baru terbit setiap hari.
            </Card>
          )}
        </div>
      </main>
    </>
  );
}
