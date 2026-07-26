"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

const API = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
const enc = encodeURIComponent;

async function api(path: string, options: RequestInit = {}) {
  const token = cookies().get("jaga_token")?.value;
  let res: Response;
  try {
    res = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers ?? {}),
      },
      cache: "no-store",
    });
  } catch {
    throw new Error("Tidak bisa menghubungi server. Pastikan backend berjalan (port 4000).");
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error ?? `HTTP ${res.status}`);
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
        location_text: String(formData.get("location_text") ?? "").trim(),
        role,
        categories: formData.getAll("categories").map(String).filter(Boolean),
      }),
    });
  } catch (e) {
    redirect(`/onboarding?role=${role}&error=${enc((e as Error).message)}`);
  }
  redirect(role === "employer" ? "/pemberi" : "/pekerja");
}

export async function updateSettings(formData: FormData) {
  try {
    const body: Record<string, unknown> = {};
    const full_name = String(formData.get("full_name") ?? "").trim();
    if (full_name) body.full_name = full_name;
    if (formData.has("phone")) body.phone = String(formData.get("phone") ?? "").trim();
    if (formData.has("location_text")) {
      body.location_text = String(formData.get("location_text") ?? "").trim();
    }
    const email = String(formData.get("email") ?? "").trim();
    if (email) body.email = email;
    if (formData.get("verified_status")) {
      body.verified_status = String(formData.get("verified_status"));
    }
    // Hanya kirim categories jika form menyertakan field categories (hindari wipe tak sengaja)
    if (formData.getAll("categories").length > 0 || formData.get("sync_categories") === "1") {
      body.categories = formData.getAll("categories").map(String).filter(Boolean);
    }
    await api("/api/auth/me", { method: "PATCH", body: JSON.stringify(body) });
  } catch (e) {
    redirect(`/pengaturan?error=${enc((e as Error).message)}`);
  }
  revalidatePath("/pengaturan");
  redirect(`/pengaturan?sukses=${enc("Profil disimpan")}`);
}

export async function gantiPassword(formData: FormData) {
  try {
    await api("/api/auth/change-password", {
      method: "POST",
      body: JSON.stringify({
        current_password: String(formData.get("current_password") ?? ""),
        new_password: String(formData.get("new_password") ?? ""),
      }),
    });
  } catch (e) {
    redirect(`/pengaturan?error=${enc((e as Error).message)}`);
  }
  redirect(`/pengaturan?sukses=${enc("Kata sandi diperbarui")}`);
}

export async function mintaResetPassword(formData: FormData) {
  let data: { message?: string; reset_url?: string };
  try {
    data = await api("/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email: String(formData.get("email") ?? "").trim() }),
    });
  } catch (e) {
    redirect(`/lupa-password?error=${enc((e as Error).message)}`);
  }
  const q = new URLSearchParams({
    sukses: data.message ?? "Jika email terdaftar, tautan reset dibuat.",
  });
  if (data.reset_url) q.set("dev_link", data.reset_url);
  redirect(`/lupa-password?${q}`);
}

export async function resetPasswordBaru(formData: FormData) {
  const token = String(formData.get("token") ?? "");
  try {
    await api("/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({
        token,
        new_password: String(formData.get("new_password") ?? ""),
      }),
    });
  } catch (e) {
    redirect(`/lupa-password/reset?token=${enc(token)}&error=${enc((e as Error).message)}`);
  }
  redirect(`/masuk?error=${enc("Kata sandi berhasil diubah. Silakan masuk.")}`);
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
        location_text: String(formData.get("location_text") ?? "").trim(),
        wage_offered: parseInt(String(formData.get("wage_offered") ?? "0"), 10) || 0,
      }),
    });
    id = data.id;
  } catch (e) {
    redirect(`/lowongan/baru?error=${enc((e as Error).message)}`);
  }
  redirect(`/lowongan/${id}?sukses=${enc("Lowongan diterbitkan")}`);
}

export async function setStatusLowongan(formData: FormData) {
  const id = String(formData.get("job_id"));
  const status = String(formData.get("status") ?? "unpublished");
  try {
    await api(`/api/jobs/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  } catch (e) {
    redirect(`/pemberi?error=${enc((e as Error).message)}`);
  }
  revalidatePath("/pemberi");
  redirect(
    `/pemberi?sukses=${enc(status === "published" ? "Lowongan ditayangkan lagi" : "Lowongan di-unpublish")}`
  );
}

export async function lamarLowongan(formData: FormData) {
  const jobId = String(formData.get("job_id"));
  try {
    await api(`/api/jobs/${jobId}/apply`, { method: "POST" });
  } catch (e) {
    redirect(`/lowongan/${jobId}?error=${enc((e as Error).message)}`);
  }
  redirect(`/pekerja/lamaran?sukses=${enc("Lamaran terkirim")}`);
}

export async function terimaLamaran(formData: FormData) {
  const jobId = String(formData.get("job_id") ?? "");
  let agreementId = "";
  try {
    const data = await api(`/api/applications/${String(formData.get("application_id"))}/accept`, {
      method: "POST",
      body: JSON.stringify({
        agreed_wage: parseInt(String(formData.get("agreed_wage") ?? "0"), 10) || 0,
      }),
    });
    agreementId = data.agreement_id;
  } catch (e) {
    redirect(
      jobId
        ? `/lowongan/${jobId}?error=${enc((e as Error).message)}`
        : `/pemberi?error=${enc((e as Error).message)}`
    );
  }
  redirect(`/kesepakatan/${agreementId}?peran=pemberi&sukses=${enc("Kesepakatan kerja tercatat")}`);
}

export async function tolakLamaran(formData: FormData) {
  const jobId = String(formData.get("job_id") ?? "");
  try {
    await api(`/api/applications/${String(formData.get("application_id"))}/reject`, {
      method: "POST",
    });
  } catch (e) {
    redirect(
      jobId
        ? `/lowongan/${jobId}?error=${enc((e as Error).message)}`
        : `/pemberi?error=${enc((e as Error).message)}`
    );
  }
  redirect(jobId ? `/lowongan/${jobId}` : "/pemberi");
}

export async function tandaiSelesai(formData: FormData) {
  const id = String(formData.get("agreement_id"));
  const peran = String(formData.get("peran") ?? "pekerja");
  try {
    await api(`/api/agreements/${id}/complete`, { method: "POST" });
  } catch (e) {
    redirect(`/kesepakatan/${id}?peran=${peran}&error=${enc((e as Error).message)}`);
  }
  redirect(`/kesepakatan/${id}?peran=${peran}&sukses=${enc("Pekerjaan distempel selesai")}`);
}

export async function tandaiSengketa(formData: FormData) {
  const id = String(formData.get("agreement_id"));
  const peran = String(formData.get("peran") ?? "pekerja");
  try {
    await api(`/api/agreements/${id}/dispute`, { method: "POST" });
  } catch (e) {
    redirect(`/kesepakatan/${id}?peran=${peran}&error=${enc((e as Error).message)}`);
  }
  redirect(`/kesepakatan/${id}?peran=${peran}&sukses=${enc("Kesepakatan ditandai sengketa")}`);
}

export async function kirimPenilaian(formData: FormData) {
  const id = String(formData.get("agreement_id"));
  const peran = String(formData.get("peran") ?? "pekerja");
  try {
    await api(`/api/agreements/${id}/ratings`, {
      method: "POST",
      body: JSON.stringify({
        score: parseInt(String(formData.get("score") ?? "0"), 10),
        comment: String(formData.get("comment") ?? "").trim(),
      }),
    });
  } catch (e) {
    redirect(`/kesepakatan/${id}?peran=${peran}&error=${enc((e as Error).message)}`);
  }
  redirect(`/kesepakatan/${id}?peran=${peran}&sukses=${enc("Penilaian tercatat")}`);
}

export async function laporkanUser(formData: FormData) {
  const back = String(formData.get("back") ?? "/pekerja");
  try {
    await api("/api/reports", {
      method: "POST",
      body: JSON.stringify({
        reported_profile_id: String(formData.get("reported_profile_id")),
        agreement_id: String(formData.get("agreement_id") ?? "") || null,
        reason: String(formData.get("reason") ?? "").trim(),
      }),
    });
  } catch (e) {
    redirect(`${back}?error=${enc((e as Error).message)}`);
  }
  redirect(`${back}?sukses=${enc("Laporan terkirim. Tim akan meninjau.")}`);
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
    /* biarkan */
  }
  redirect(`/pesan/${conversationId}`);
}

export async function simpanLowongan(jobId: string) {
  await api(`/api/saved/${jobId}`, { method: "POST" });
  revalidatePath("/pekerja/tersimpan");
}

export async function hapusSimpanan(jobId: string) {
  await api(`/api/saved/${jobId}`, { method: "DELETE" });
  revalidatePath("/pekerja/tersimpan");
  revalidatePath("/pekerja");
}

export async function hapusSimpananForm(formData: FormData) {
  const jobId = String(formData.get("job_id"));
  try {
    await hapusSimpanan(jobId);
  } catch (e) {
    redirect(`/pekerja/tersimpan?error=${enc((e as Error).message)}`);
  }
  redirect("/pekerja/tersimpan");
}
