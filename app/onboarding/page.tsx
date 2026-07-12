import { redirect } from "next/navigation";
import Header from "@/components/Header";
import { simpanProfil } from "@/app/actions";
import { Button, Card, Field, Input, Note, Select } from "@/components/ui";
import { KATEGORI } from "@/lib/wage";
import { createClient } from "@/lib/supabase/server";

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/masuk");

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();
  const { data: cats } = await supabase
    .from("worker_categories")
    .select("category")
    .eq("profile_id", user.id);
  const dipilih = new Set((cats ?? []).map((c) => c.category));

  return (
    <>
      <Header />
      <main className="mx-auto max-w-md px-4 py-10">
        <h1 className="font-display text-3xl font-bold">Lengkapi Profil</h1>
        <p className="mt-2 text-ink/70">
          Data ini tampil di buku kerja dan lowongan Anda.
        </p>
        <Card className="mt-6">
          <Note message={searchParams.error} />
          <form action={simpanProfil} className="space-y-4">
            <Field label="Nama lengkap">
              <Input name="full_name" defaultValue={profile?.full_name ?? ""} required />
            </Field>
            <Field label="Nomor HP (opsional)">
              <Input name="phone" type="tel" defaultValue={profile?.phone ?? ""} />
            </Field>
            <Field label="Peran">
              <Select name="role" defaultValue={profile?.role ?? ""} required>
                <option value="" disabled>
                  Pilih peran
                </option>
                <option value="worker">Pekerja</option>
                <option value="employer">Pemberi Kerja</option>
              </Select>
            </Field>
            <fieldset>
              <legend className="text-sm font-medium">
                Keahlian Anda (isi jika mendaftar sebagai pekerja)
              </legend>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {Object.entries(KATEGORI).map(([key, k]) => (
                  <label
                    key={key}
                    className="cursor-pointer rounded-md border border-ink/25 p-2 text-sm has-[:checked]:border-stamp-blue has-[:checked]:bg-blue-50"
                  >
                    <input
                      type="checkbox"
                      name="categories"
                      value={key}
                      defaultChecked={dipilih.has(key)}
                      className="mr-2"
                    />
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
