import Link from "next/link";
import Header from "@/components/Header";
import { mintaResetPassword } from "@/app/actions";
import { Button, Card, Field, Input, Note } from "@/components/ui";

export const metadata = { title: "Lupa Kata Sandi — JAGA" };

export default function LupaPasswordPage({
  searchParams,
}: {
  searchParams: { error?: string; sukses?: string; dev_link?: string };
}) {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-md px-4 py-12">
        <h1 className="font-display text-3xl font-bold">Lupa kata sandi</h1>
        <p className="mt-2 text-sm text-ink/70">
          Masukkan email akun. Jika terdaftar, tautan atur ulang dibuat (di mode dev, tautan
          ditampilkan di bawah / log server).
        </p>
        <Note message={searchParams.error} />
        <Note message={searchParams.sukses} tone="success" />
        {searchParams.dev_link && (
          <p className="mt-3 break-all rounded-md border border-stamp-blue/30 bg-blue-50 px-3 py-2 text-xs text-stamp-blue">
            Dev link:{" "}
            <Link href={searchParams.dev_link} className="underline">
              {searchParams.dev_link}
            </Link>
          </p>
        )}
        <Card className="mt-6">
          <form action={mintaResetPassword} className="space-y-4">
            <Field label="Email">
              <Input name="email" type="email" required autoComplete="email" />
            </Field>
            <Button type="submit" className="w-full">
              Kirim tautan reset
            </Button>
          </form>
        </Card>
        <p className="mt-4 text-center text-sm">
          <Link href="/masuk" className="text-stamp-blue hover:underline">
            Kembali ke masuk
          </Link>
        </p>
      </main>
    </>
  );
}
