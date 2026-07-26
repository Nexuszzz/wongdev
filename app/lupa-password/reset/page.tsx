import Link from "next/link";
import Header from "@/components/Header";
import { resetPasswordBaru } from "@/app/actions";
import { Button, Card, Field, Input, Note } from "@/components/ui";

export const metadata = { title: "Atur Ulang Sandi — JAGA" };

export default function ResetPasswordPage({
  searchParams,
}: {
  searchParams: { token?: string; error?: string };
}) {
  const token = searchParams.token ?? "";
  return (
    <>
      <Header />
      <main className="mx-auto max-w-md px-4 py-12">
        <h1 className="font-display text-3xl font-bold">Atur ulang sandi</h1>
        <Note message={searchParams.error} />
        {!token ? (
          <Card className="mt-6">
            <p className="text-sm text-ink/70">Token tidak ada. Minta tautan baru dari halaman lupa sandi.</p>
            <Link href="/lupa-password" className="mt-3 inline-block text-sm text-stamp-blue hover:underline">
              Lupa kata sandi
            </Link>
          </Card>
        ) : (
          <Card className="mt-6">
            <form action={resetPasswordBaru} className="space-y-4">
              <input type="hidden" name="token" value={token} />
              <Field label="Kata sandi baru (min. 8)">
                <Input name="new_password" type="password" minLength={8} required autoComplete="new-password" />
              </Field>
              <Button type="submit" className="w-full">
                Simpan sandi baru
              </Button>
            </form>
          </Card>
        )}
      </main>
    </>
  );
}
