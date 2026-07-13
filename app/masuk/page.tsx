import Link from "next/link";
import Header from "@/components/Header";
import { masukDemo } from "@/app/demo-actions";
import { Button, Card, Field, Input } from "@/components/ui";

export default function MasukPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-md px-4 py-10">
        <h1 className="font-display text-3xl font-bold">Masuk ke JAGA</h1>
        <Card className="mt-6">
          <form action={masukDemo} className="space-y-4">
            <Field label="Email">
              <Input name="email" type="email" autoComplete="email" required />
            </Field>
            <Field label="Kata sandi">
              <Input name="password" type="password" autoComplete="current-password" required />
            </Field>
            <fieldset>
              <legend className="text-sm font-medium">Masuk sebagai</legend>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <label className="cursor-pointer rounded-md border border-ink/25 p-3 text-sm has-[:checked]:border-stamp-blue has-[:checked]:bg-blue-50">
                  <input type="radio" name="role" value="worker" defaultChecked className="mr-2" />
                  Pekerja
                </label>
                <label className="cursor-pointer rounded-md border border-ink/25 p-3 text-sm has-[:checked]:border-stamp-blue has-[:checked]:bg-blue-50">
                  <input type="radio" name="role" value="employer" className="mr-2" />
                  Pemberi Kerja
                </label>
              </div>
            </fieldset>
            <Button type="submit" className="w-full">
              Masuk
            </Button>
          </form>
        </Card>
        <p className="mt-4 text-sm">
          Belum punya akun?{" "}
          <Link href="/daftar" className="text-stamp-blue underline">
            Daftar
          </Link>
        </p>
      </main>
    </>
  );
}
