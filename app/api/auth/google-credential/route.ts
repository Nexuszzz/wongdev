import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const API = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const role = body.role === "employer" ? "employer" : "worker";

    let res: Response;
    if (body.mode === "code_popup" && body.code) {
      // GIS popup → code + redirect_uri=postmessage
      res = await fetch(`${API}/api/auth/google/exchange`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: body.code, state: role, popup: true }),
        cache: "no-store",
      });
    } else if (body.credential) {
      res = await fetch(`${API}/api/auth/google/id-token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ credential: body.credential, role }),
        cache: "no-store",
      });
    } else {
      return NextResponse.json({ error: "Data Google tidak lengkap." }, { status: 400 });
    }

    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.token) {
      return NextResponse.json(
        { error: data.error ?? "Gagal masuk dengan Google" },
        { status: 400 }
      );
    }

    cookies().set("jaga_token", data.token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return NextResponse.json({
      ok: true,
      role: data.role,
      redirect: data.role === "employer" ? "/pemberi" : "/pekerja",
    });
  } catch (e) {
    return NextResponse.json(
      { error: "Tidak bisa menghubungi server: " + (e as Error).message },
      { status: 500 }
    );
  }
}
