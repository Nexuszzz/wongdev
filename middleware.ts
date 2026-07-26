import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Area yang butuh login (cookie jaga_token)
const PROTECTED_PREFIXES = [
  "/pekerja",
  "/pemberi",
  "/pengaturan",
  "/pesan",
  "/kesepakatan",
  "/lowongan/baru",
];

// Auth pages — jika sudah login, arahkan ke area
const AUTH_PAGES = ["/masuk", "/daftar"];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = req.cookies.get("jaga_token")?.value;

  const needsAuth = PROTECTED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(p + "/")
  );

  if (needsAuth && !token) {
    const url = req.nextUrl.clone();
    url.pathname = "/masuk";
    url.searchParams.set("error", "Silakan masuk dulu untuk membuka halaman ini.");
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (token && AUTH_PAGES.includes(pathname)) {
    // Biarkan user di auth page jika ingin ganti akun; tidak paksa redirect.
    // (Keluar dulu lewat menu keluar.)
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/pekerja/:path*",
    "/pemberi/:path*",
    "/pengaturan/:path*",
    "/pesan/:path*",
    "/kesepakatan/:path*",
    "/lowongan/baru",
  ],
};
