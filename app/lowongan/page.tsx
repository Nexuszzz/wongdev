import Link from "next/link";
import Header from "@/components/Header";
import Reveal from "@/components/Reveal";
import { Button, Card, Input, Select } from "@/components/ui";
import { DEMO_JOBS } from "@/lib/demo";
import { rupiah } from "@/lib/format";
import { KATEGORI } from "@/lib/wage";

// Mode demo frontend: daftar lowongan dari data contoh, tanpa backend.
export default function LowonganPage({
  searchParams,
}: {
  searchParams: { kategori?: string; upah_min?: string };
}) {
  const upahMin = parseInt(searchParams.upah_min ?? "", 10);
  const jobs = DEMO_JOBS.filter(
    (j) =>
      (!searchParams.kategori || j.category === searchParams.kategori) &&
      (isNaN(upahMin) || j.wage >= upahMin)
  );

  return (
    <>
      <Header />
      <main className="mx-auto max-w-5xl px-4 py-10">
        <p className="font-mono text-sm tracking-widest text-stamp-blue">LOWONGAN TERBUKA</p>
        <h1 className="mt-2 font-display text-3xl font-bold md:text-4xl">Cari Pekerjaan</h1>
        <p className="mt-2 text-ink/70">
          Semua lowongan sudah lolos Kalkulator Upah Wajar — tidak ada upah di bawah standar.
        </p>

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
                  {KATEGORI[j.category]?.label ?? j.category} · {j.employer} · {j.location}
                </p>
                <p className="mt-1 font-mono text-xs text-ink/50">{j.postedAt}</p>
              </div>
              <div className="flex items-center gap-4">
                <p className="font-mono text-lg font-bold text-upah-gold">
                  {rupiah(j.wage)}/hari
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
              Tidak ada lowongan yang cocok dengan filter ini. Longgarkan filter untuk melihat
              lebih banyak pilihan.
            </Card>
          )}
        </Reveal>
      </main>
    </>
  );
}
