import Link from "next/link";
import Header from "@/components/Header";
import { signIn } from "@/app/actions";
import { Button, Card, Field, Input, Note } from "@/components/ui";

export default function MasukPage({ searchParams }: { searchParams: { error?: string } }) {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-md px-4 py-10">
        <h1 className="font-display text-3xl font-bold">Masuk ke JAGA</h1>
        <Card className="mt-6">
          <Note message={searchParams.error} />
          <form action={signIn} className="space-y-4">
            <Field label="Email">
              <Input name="email" type="email" autoComplete="email" required />
            </Field>
            <Field label="Kata sandi">
              <Input name="password" type="password" autoComplete="current-password" required />
            </Field>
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
