import AppShell from "@/components/AppShell";
import BackButton from "@/components/BackButton";
import Reveal from "@/components/Reveal";
import { terbitkanDemo } from "@/app/demo-actions";
import { Button, Card, Field, Input, Select, Textarea } from "@/components/ui";
import { rupiah } from "@/lib/format";
import { KATEGORI } from "@/lib/wage";

export const metadata = { title: "Pasang Lowongan — JAGA" };

export default function LowonganBaruPage() {
  return (
    <AppShell peran="pemberi">
      <div className="mx-auto max-w-2xl px-4 py-8 lg:px-8">
        <BackButton fallback="/pemberi" label="Kembali ke Beranda" />
        <Reveal>
          <h1 className="mt-4 font-display text-3xl font-bold">Pasang Lowongan</h1>
          <p className="mt-1 text-sm text-ink/70">
            Upah diperiksa Kalkulator Upah Wajar sebelum lowongan terbit.
          </p>
        </Reveal>

        <Reveal delay={0.08}>
          <Card className="mt-6">
            <form action={terbitkanDemo} className="space-y-4">
              <Field label="Judul pekerjaan">
                <Input name="title" placeholder="Contoh: Bersih-bersih rumah 2 lantai" required />
              </Field>
              <Field label="Kategori">
                <Select name="category" defaultValue="" required>
                  <option value="" disabled>
                    Pilih kategori
                  </option>
                  {Object.entries(KATEGORI).map(([key, k]) => (
                    <option key={key} value={key}>
                      {k.label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Deskripsi pekerjaan">
                <Textarea
                  name="description"
                  placeholder="Jelaskan lingkup kerja, lokasi, dan perkiraan durasi."
                />
              </Field>
              <Field label="Upah per hari (Rp)">
                <Input name="wage_offered" type="number" min={0} step={5000} required />
              </Field>
              <Button type="submit" className="w-full">
                Terbitkan Lowongan
              </Button>
            </form>
          </Card>
        </Reveal>

        <Reveal delay={0.15}>
          <Card className="mt-4">
            <h2 className="font-display font-semibold">Standar Upah Wajar (per hari)</h2>
            <ul className="mt-2 space-y-1 text-sm">
              {Object.entries(KATEGORI).map(([key, k]) => (
                <li key={key} className="flex justify-between">
                  <span>{k.label}</span>
                  <span className="font-mono text-upah-gold">{rupiah(k.hariMin)}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs text-ink/60">
              Lowongan dengan upah di bawah standar ini tidak bisa terbit.
            </p>
          </Card>
        </Reveal>
      </div>
    </AppShell>
  );
}
