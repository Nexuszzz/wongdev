import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const API = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

// Google mengarahkan ke sini (port 3000) dengan ?code=&state=
// Kita tukar code lewat backend, set cookie JWT, lalu masuk ke app.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const error = url.searchParams.get("error");

  if (error || !code) {
    return NextResponse.redirect(
      new URL(
        `/masuk?error=${encodeURIComponent(error ?? "Login Google dibatalkan atau gagal.")}`,
        url.origin
      )
    );
  }

  try {
    const res = await fetch(`${API}/api/auth/google/exchange`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code, state }),
      cache: "no-store",
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.token) {
      throw new Error(data.error ?? "Gagal menukar kode Google");
    }

    cookies().set("jaga_token", data.token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    const dest = data.role === "employer" ? "/pemberi" : "/pekerja";
    return NextResponse.redirect(new URL(dest, url.origin));
  } catch (e) {
    return NextResponse.redirect(
      new URL(
        `/masuk?error=${encodeURIComponent("Masuk dengan Google gagal: " + (e as Error).message)}`,
        url.origin
      )
    );
  }
}
