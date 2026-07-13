import { cookies } from "next/headers";
import { NextResponse } from "next/server";

// Tujuan akhir Google OAuth: pasang JWT JAGA sebagai cookie httpOnly,
// lalu arahkan ke area sesuai peran.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const token = url.searchParams.get("token");
  const role = url.searchParams.get("role") === "employer" ? "pemberi" : "pekerja";

  if (!token) {
    return NextResponse.redirect(
      new URL(`/masuk?error=${encodeURIComponent("Sesi Google tidak diterima. Coba lagi.")}`, url.origin)
    );
  }

  cookies().set("jaga_token", token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return NextResponse.redirect(new URL(`/${role}`, url.origin));
}
