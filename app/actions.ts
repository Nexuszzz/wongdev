"use server";

// Lapisan integrasi frontend -> backend Express (server/).
// UI saat ini berjalan dalam mode demo (app/demo-actions.ts); actions di bawah
// siap dipakai saat halaman disambungkan ke backend sungguhan.
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const API = process.env.API_URL ?? "http://localhost:4000";
const enc = encodeURIComponent;

async function api(path: string, options: RequestInit = {}) {
  const token = cookies().get("jaga_token")?.value;
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers ?? {}),
    },
    cache: "no-store",
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? `HTTP ${res.status}`);
  return data;
}

function simpanToken(token: string) {
  cookies().set("jaga_token", token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function signUp(formData: FormData) {
  const role = String(formData.get("role") ?? "worker");
  try {
    const data = await api("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify({
        email: String(formData.get("email") ?? "").trim(),
        password: String(formData.get("password") ?? ""),
        full_name: String(formData.get("full_name") ?? "").trim(),
        role,
      }),
    });
    simpanToken(data.token);
  } catch (e) {
    redirect(`/daftar?error=${enc((e as Error).message)}`);
  }
  redirect(`/onboarding?role=${role}`);
}

export async function signIn(formData: FormData) {
  let role = "worker";
  try {
    const data = await api("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: String(formData.get("email") ?? "").trim(),
        password: String(formData.get("password") ?? ""),
      }),
    });
    simpanToken(data.token);
    role = data.profile?.role ?? "worker";
  } catch (e) {
    redirect(`/masuk?error=${enc((e as Error).message)}`);
  }
  redirect(role === "employer" ? "/pemberi" : "/pekerja");
}

export async function signOut() {
  cookies().delete("jaga_token");
  redirect("/");
}

export async function simpanProfil(formData: FormData) {
  const role = String(formData.get("role") ?? "worker");
  try {
    await api("/api/auth/me", {
      method: "PATCH",
      body: JSON.stringify({
        full_name: String(formData.get("full_name") ?? "").trim(),
        phone: String(formData.get("phone") ?? "").trim(),
        role,
        categories: formData.getAll("categories").map(String),
      }),
    });
  } catch (e) {
    redirect(`/onboarding?error=${enc((e as Error).message)}`);
  }
  redirect(role === "employer" ? "/pemberi" : "/pekerja");
}

export async function terbitkanLowongan(formData: FormData) {
  let id = "";
  try {
    const data = await api("/api/jobs", {
      method: "POST",
      body: JSON.stringify({
        title: String(formData.get("title") ?? "").trim(),
        category: String(formData.get("category") ?? ""),
        description: String(formData.get("description") ?? "").trim(),
        wage_offered: parseInt(String(formData.get("wage_offered") ?? "0"), 10) || 0,
      }),
    });
    id = data.id;
  } catch (e) {
    redirect(`/lowongan/baru?error=${enc((e as Error).message)}`);
  }
  redirect(`/lowongan/${id}?sukses=${enc("Lowongan diterbitkan")}`);
}

export async function lamarLowongan(formData: FormData) {
  const jobId = String(formData.get("job_id"));
  try {
    await api(`/api/jobs/${jobId}/apply`, { method: "POST" });
  } catch (e) {
    redirect(`/lowongan/${jobId}?error=${enc((e as Error).message)}`);
  }
  redirect(`/lowongan/${jobId}?sukses=${enc("Lamaran terkirim")}`);
}

export async function terimaLamaran(formData: FormData) {
  const jobId = String(formData.get("job_id"));
  let agreementId = "";
  try {
    const data = await api(`/api/applications/${String(formData.get("application_id"))}/accept`, {
      method: "POST",
      body: JSON.stringify({ agreed_wage: parseInt(String(formData.get("agreed_wage") ?? "0"), 10) || 0 }),
    });
    agreementId = data.agreement_id;
  } catch (e) {
    redirect(`/lowongan/${jobId}?error=${enc((e as Error).message)}`);
  }
  redirect(`/kesepakatan/${agreementId}?peran=pemberi&sukses=${enc("Kesepakatan kerja tercatat")}`);
}

export async function tolakLamaran(formData: FormData) {
  const jobId = String(formData.get("job_id"));
  try {
    await api(`/api/applications/${String(formData.get("application_id"))}/reject`, { method: "POST" });
  } catch (e) {
    redirect(`/lowongan/${jobId}?error=${enc((e as Error).message)}`);
  }
  redirect(`/lowongan/${jobId}`);
}

export async function tandaiSelesai(formData: FormData) {
  const id = String(formData.get("agreement_id"));
  try {
    await api(`/api/agreements/${id}/complete`, { method: "POST" });
  } catch (e) {
    redirect(`/kesepakatan/${id}?error=${enc((e as Error).message)}`);
  }
  redirect(`/kesepakatan/${id}?sukses=${enc("Pekerjaan distempel selesai")}`);
}

export async function kirimPenilaian(formData: FormData) {
  const id = String(formData.get("agreement_id"));
  try {
    await api(`/api/agreements/${id}/ratings`, {
      method: "POST",
      body: JSON.stringify({
        score: parseInt(String(formData.get("score") ?? "0"), 10),
        comment: String(formData.get("comment") ?? "").trim(),
      }),
    });
  } catch (e) {
    redirect(`/kesepakatan/${id}?error=${enc((e as Error).message)}`);
  }
  redirect(`/kesepakatan/${id}?sukses=${enc("Penilaian tercatat")}`);
}

export async function mulaiPercakapan(formData: FormData) {
  let id = "";
  try {
    const data = await api("/api/conversations", {
      method: "POST",
      body: JSON.stringify({
        employer_id: String(formData.get("employer_id")),
        worker_id: String(formData.get("worker_id")),
        job_id: String(formData.get("job_id") ?? "") || null,
      }),
    });
    id = data.id;
  } catch (e) {
    redirect(`/pesan?error=${enc((e as Error).message)}`);
  }
  redirect(`/pesan/${id}`);
}

export async function kirimPesan(formData: FormData) {
  const conversationId = String(formData.get("conversation_id"));
  try {
    await api(`/api/conversations/${conversationId}/messages`, {
      method: "POST",
      body: JSON.stringify({ content: String(formData.get("content") ?? "").trim() }),
    });
  } catch {
    // biarkan halaman menampilkan ulang; pesan gagal tidak menghapus draf di UI
  }
  redirect(`/pesan/${conversationId}`);
}
