import Link from "next/link";
import Header from "@/components/Header";
import { signUp } from "@/app/actions";
import { Button, Card, Field, Input, Note } from "@/components/ui";

export default function DaftarPage({ searchParams }: { searchParams: { error?: string } }) {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-md px-4 py-10">
        <h1 className="font-display text-3xl font-bold">Buat Akun JAGA</h1>
        <p className="mt-2 text-ink/70">Mulai catat kerja Anda sebagai jejak yang sah.</p>
        <Card className="mt-6">
          <Note message={searchParams.error} />
          <form action={signUp} className="space-y-4">
            <Field label="Nama lengkap">
              <Input name="full_name" autoComplete="name" required />
            </Field>
            <Field label="Email">
              <Input name="email" type="email" autoComplete="email" required />
            </Field>
            <Field label="Kata sandi (minimal 8 karakter)">
              <Input name="password" type="password" minLength={8} required />
            </Field>
            <fieldset>
              <legend className="text-sm font-medium">Saya mendaftar sebagai</legend>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <label className="cursor-pointer rounded-md border border-ink/25 p-3 text-sm has-[:checked]:border-stamp-blue has-[:checked]:bg-blue-50">
                  <input type="radio" name="role" value="worker" required className="mr-2" />
                  Pekerja
                </label>
                <label className="cursor-pointer rounded-md border border-ink/25 p-3 text-sm has-[:checked]:border-stamp-blue has-[:checked]:bg-blue-50">
                  <input type="radio" name="role" value="employer" required className="mr-2" />
                  Pemberi Kerja
                </label>
              </div>
            </fieldset>
            <Button type="submit" className="w-full">
              Buat Akun
            </Button>
          </form>
        </Card>
        <p className="mt-4 text-sm">
          Sudah punya akun?{" "}
          <Link href="/masuk" className="text-stamp-blue underline">
            Masuk
          </Link>
        </p>
      </main>
    </>
  );
}
