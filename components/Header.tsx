import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/actions";

export default async function Header() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <header className="border-b border-ink/10 bg-paper">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/" className="font-display text-xl font-bold text-stamp-blue">
          JAGA
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/lowongan" className="hover:underline">
            Lowongan
          </Link>
          {user ? (
            <>
              <Link href="/dasbor" className="hover:underline">
                Dasbor
              </Link>
              <Link href="/pesan" className="hover:underline">
                Pesan
              </Link>
              <form action={signOut}>
                <button className="text-ink/70 hover:underline">Keluar</button>
              </form>
            </>
          ) : (
            <>
              <Link href="/masuk" className="hover:underline">
                Masuk
              </Link>
              <Link
                href="/daftar"
                className="rounded-md bg-stamp-blue px-3 py-1.5 font-medium text-white transition-transform duration-150 hover:-translate-y-0.5"
              >
                Daftar
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
