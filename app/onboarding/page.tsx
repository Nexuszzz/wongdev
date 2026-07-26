import Header from "@/components/Header";
import { simpanProfil } from "@/app/actions";
import { Button, Card, Field, Input, Note, Select } from "@/components/ui";
import { KATEGORI } from "@/lib/wage";

export default function OnboardingPage({
  searchParams,
}: {
  searchParams: { role?: string; error?: string };
}) {
  const role = searchParams.role === "employer" ? "employer" : "worker";
  return (
    <>
      <Header />
      <main className="mx-auto max-w-md px-4 py-10">
        <h1 className="font-display text-3xl font-bold">Lengkapi Profil</h1>
        <p className="mt-2 text-ink/70">Data ini tampil di buku kerja dan lowongan Anda.</p>
        <Note message={searchParams.error} />
        <Card className="mt-6">
          <form action={simpanProfil} className="space-y-4">
            <Field label="Nama lengkap">
              <Input name="full_name" required />
            </Field>
            <Field label="Nomor HP (opsional)">
              <Input name="phone" type="tel" />
            </Field>
            <Field label="Lokasi (opsional)">
              <Input name="location_text" placeholder="Contoh: Coblong, Bandung" />
            </Field>
            <Field label="Peran">
              <Select name="role" defaultValue={role} required>
                <option value="worker">Pekerja</option>
                <option value="employer">Pemberi Kerja</option>
              </Select>
            </Field>
            <fieldset>
              <legend className="text-sm font-medium">Keahlian Anda (khusus pekerja)</legend>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {Object.entries(KATEGORI).map(([key, k]) => (
                  <label
                    key={key}
                    className="cursor-pointer rounded-md border border-ink/25 p-2 text-sm has-[:checked]:border-stamp-blue has-[:checked]:bg-blue-50"
                  >
                    <input type="checkbox" name="categories" value={key} className="mr-2" />
                    {k.label}
                  </label>
                ))}
              </div>
            </fieldset>
            <Button type="submit" className="w-full">
              Simpan Profil
            </Button>
          </form>
        </Card>
      </main>
    </>
  );
}
