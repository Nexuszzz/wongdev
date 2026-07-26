import Link from "next/link";
import Header from "@/components/Header";
import Reveal from "@/components/Reveal";
import { Button, Card, Input, Select } from "@/components/ui";
import { apiFetch, type Job } from "@/lib/api";
import { rupiah } from "@/lib/format";
import { KATEGORI } from "@/lib/wage";

export default async function LowonganPage({
  searchParams,
}: {
  searchParams: { kategori?: string; upah_min?: string };
}) {
  const qs = new URLSearchParams();
  if (searchParams.kategori) qs.set("kategori", searchParams.kategori);
  if (searchParams.upah_min) qs.set("upah_min", searchParams.upah_min);
  const path = `/api/jobs${qs.toString() ? `?${qs}` : ""}`;
  const res = await apiFetch<Job[]>(path);
  const jobs = res.ok ? res.data : [];

  return (
    <>
      <Header />
      <main className="mx-auto max-w-5xl px-4 py-10">
        <p className="font-mono text-sm tracking-widest text-stamp-blue">LOWONGAN TERBUKA</p>
        <h1 className="mt-2 font-display text-3xl font-bold md:text-4xl">Cari Pekerjaan</h1>
        <p className="mt-2 text-ink/70">
          Semua lowongan sudah lolos Kalkulator Upah Wajar — tidak ada upah di bawah standar.
        </p>
        {!res.ok && (
          <p className="mt-4 text-sm text-alert" role="alert">
            {res.error}
          </p>
        )}

        <form method="GET" className="mt-6 flex flex-wrap items-end gap-3">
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

        <Reveal className="mt-6 space-y-3">
          {jobs.map((j) => (
            <Card
              key={j.id}
              className="flex flex-wrap items-center justify-between gap-4 transition-transform duration-150 hover:-translate-y-0.5"
            >
              <div className="min-w-0">
                <p className="font-display text-lg font-semibold">{j.title}</p>
                <p className="mt-0.5 text-sm text-ink/70">
                  {KATEGORI[j.category]?.label ?? j.category}
                  {j.employer_name ? ` · ${j.employer_name}` : ""}
                  {j.location_text ? ` · ${j.location_text}` : ""}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <p className="font-mono text-lg font-bold text-upah-gold">
                  {rupiah(j.wage_offered)}/hari
                </p>
                <Link
                  href={`/lowongan/${j.id}`}
                  className="rounded-md bg-stamp-blue px-4 py-2 text-sm font-medium text-white transition-transform duration-150 hover:-translate-y-0.5"
                >
                  Lihat &amp; Lamar
                </Link>
              </div>
            </Card>
          ))}
          {!jobs.length && (
            <Card>
              {res.ok
                ? "Belum ada lowongan. Pemberi kerja bisa memasang lowongan setelah mendaftar."
                : "Gagal memuat lowongan. Pastikan server backend berjalan."}
            </Card>
          )}
        </Reveal>
      </main>
    </>
  );
}
