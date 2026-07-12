"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { cekUpah } from "@/lib/wage";

const enc = encodeURIComponent;

async function requireUser() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/masuk");
  return { supabase, user: user! };
}

// ---------- Auth ----------
export async function signUp(formData: FormData) {
  const supabase = createClient();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const fullName = String(formData.get("full_name") ?? "").trim();
  const role = String(formData.get("role") ?? "");
  if (!email || password.length < 8 || !fullName || !["worker", "employer"].includes(role)) {
    redirect(
      `/daftar?error=${enc("Lengkapi nama, email, kata sandi (minimal 8 karakter), dan pilih peran Anda.")}`
    );
  }
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName, role } },
  });
  if (error) redirect(`/daftar?error=${enc("Pendaftaran gagal: " + error.message)}`);
  redirect("/onboarding");
}

export async function signIn(formData: FormData) {
  const supabase = createClient();
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error)
    redirect(`/masuk?error=${enc("Email atau kata sandi salah. Periksa kembali lalu coba lagi.")}`);
  redirect("/dasbor");
}

export async function signOut() {
  const supabase = createClient();
  await supabase.auth.signOut();
  redirect("/");
}

// ---------- Profil / Onboarding ----------
export async function simpanProfil(formData: FormData) {
  const { supabase, user } = await requireUser();
  const fullName = String(formData.get("full_name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim();
  const role = String(formData.get("role") ?? "");
  if (!fullName || !["worker", "employer"].includes(role)) {
    redirect(
      `/onboarding?error=${enc("Isi nama lengkap dan pilih peran — nama ini tampil di buku kerja Anda.")}`
    );
  }
  const { error } = await supabase
    .from("profiles")
    .update({ full_name: fullName, phone, role })
    .eq("id", user.id);
  if (error) redirect(`/onboarding?error=${enc("Profil gagal disimpan: " + error.message)}`);

  if (role === "worker") {
    const cats = formData.getAll("categories").map(String).filter(Boolean);
    await supabase.from("worker_categories").delete().eq("profile_id", user.id);
    if (cats.length) {
      await supabase
        .from("worker_categories")
        .insert(cats.map((c) => ({ profile_id: user.id, category: c })));
    }
  }
  redirect("/dasbor");
}

// ---------- Lowongan ----------
export async function terbitkanLowongan(formData: FormData) {
  const { supabase, user } = await requireUser();
  const title = String(formData.get("title") ?? "").trim();
  const category = String(formData.get("category") ?? "");
  const description = String(formData.get("description") ?? "").trim();
  const wage = parseInt(String(formData.get("wage_offered") ?? "0"), 10) || 0;
  if (!title || !category || wage <= 0) {
    redirect(`/lowongan/baru?error=${enc("Isi judul, kategori, dan upah harian dalam angka.")}`);
  }
  const { standar, wajar } = cekUpah(category, wage);
  if (!wajar) {
    redirect(
      `/lowongan/baru?error=${enc(
        `Upah Rp ${wage.toLocaleString("id-ID")} di bawah standar wajar Rp ${standar.toLocaleString(
          "id-ID"
        )}/hari untuk kategori ini. Naikkan upah agar lowongan bisa terbit.`
      )}`
    );
  }
  const { data, error } = await supabase
    .from("jobs")
    .insert({
      employer_id: user.id,
      title,
      category,
      description,
      wage_offered: wage,
      status: "published",
    })
    .select("id")
    .single();
  if (error || !data)
    redirect(`/lowongan/baru?error=${enc("Lowongan gagal terbit: " + (error?.message ?? ""))}`);
  redirect(`/lowongan/${data!.id}?sukses=${enc("Lowongan diterbitkan")}`);
}

export async function tutupLowongan(formData: FormData) {
  const { supabase, user } = await requireUser();
  const id = String(formData.get("job_id"));
  await supabase
    .from("jobs")
    .update({ status: "unpublished" })
    .eq("id", id)
    .eq("employer_id", user.id);
  revalidatePath("/dasbor");
  revalidatePath(`/lowongan/${id}`);
}

// ---------- Lamaran ----------
export async function lamarLowongan(formData: FormData) {
  const { supabase, user } = await requireUser();
  const jobId = String(formData.get("job_id"));
  const { error } = await supabase
    .from("applications")
    .insert({ job_id: jobId, worker_id: user.id });
  if (error) {
    redirect(
      `/lowongan/${jobId}?error=${enc("Lamaran gagal terkirim — Anda mungkin sudah melamar lowongan ini.")}`
    );
  }
  redirect(`/lowongan/${jobId}?sukses=${enc("Lamaran terkirim")}`);
}

function kodeKesepakatan() {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
  return `JAG-${new Date().getFullYear()}-${s}`;
}

export async function terimaLamaran(formData: FormData) {
  const { supabase } = await requireUser();
  const appId = String(formData.get("application_id"));
  const jobId = String(formData.get("job_id"));
  const wage = parseInt(String(formData.get("agreed_wage") ?? "0"), 10) || 0;
  if (wage <= 0) {
    redirect(`/lowongan/${jobId}?error=${enc("Isi upah yang disepakati dalam angka sebelum menerima.")}`);
  }
  // RLS memastikan hanya employer pemilik job yang bisa melakukan ini
  const { error: e1 } = await supabase
    .from("applications")
    .update({ status: "agreed" })
    .eq("id", appId);
  const { data: ag, error: e2 } = await supabase
    .from("agreements")
    .insert({
      application_id: appId,
      agreement_code: kodeKesepakatan(),
      agreed_wage: wage,
      start_date: new Date().toISOString().slice(0, 10),
    })
    .select("id")
    .single();
  if (e1 || e2 || !ag) {
    redirect(
      `/lowongan/${jobId}?error=${enc("Kesepakatan gagal dibuat. Muat ulang halaman lalu coba lagi.")}`
    );
  }
  redirect(`/kesepakatan/${ag!.id}?sukses=${enc("Kesepakatan kerja tercatat")}`);
}

export async function tolakLamaran(formData: FormData) {
  const { supabase } = await requireUser();
  const appId = String(formData.get("application_id"));
  const jobId = String(formData.get("job_id"));
  await supabase.from("applications").update({ status: "rejected" }).eq("id", appId);
  revalidatePath(`/lowongan/${jobId}`);
}

// ---------- Kesepakatan ----------
export async function tandaiSelesai(formData: FormData) {
  const { supabase } = await requireUser();
  const id = String(formData.get("agreement_id"));
  const appId = String(formData.get("application_id"));
  await supabase.from("agreements").update({ status: "completed" }).eq("id", id);
  await supabase.from("applications").update({ status: "completed" }).eq("id", appId);
  revalidatePath(`/kesepakatan/${id}`);
  revalidatePath("/dasbor");
}

// ---------- Penilaian ----------
export async function kirimPenilaian(formData: FormData) {
  const { supabase, user } = await requireUser();
  const agreementId = String(formData.get("agreement_id"));
  const rateeId = String(formData.get("ratee_id"));
  const score = parseInt(String(formData.get("score") ?? "0"), 10);
  const comment = String(formData.get("comment") ?? "").trim();
  if (score < 1 || score > 5) {
    redirect(`/kesepakatan/${agreementId}?error=${enc("Pilih nilai 1 sampai 5.")}`);
  }
  const { error } = await supabase
    .from("ratings")
    .insert({ agreement_id: agreementId, rater_id: user.id, ratee_id: rateeId, score, comment });
  if (error) {
    redirect(
      `/kesepakatan/${agreementId}?error=${enc("Penilaian gagal terkirim — Anda mungkin sudah menilai kesepakatan ini.")}`
    );
  }
  redirect(`/kesepakatan/${agreementId}?sukses=${enc("Penilaian tercatat")}`);
}

// ---------- Pesan ----------
export async function mulaiPercakapan(formData: FormData) {
  const { supabase } = await requireUser();
  const workerId = String(formData.get("worker_id"));
  const employerId = String(formData.get("employer_id"));
  const jobId = String(formData.get("job_id") ?? "") || null;
  const { data: existing } = await supabase
    .from("conversations")
    .select("id")
    .eq("employer_id", employerId)
    .eq("worker_id", workerId)
    .maybeSingle();
  if (existing) redirect(`/pesan/${existing.id}`);
  const { data, error } = await supabase
    .from("conversations")
    .insert({ employer_id: employerId, worker_id: workerId, job_id: jobId })
    .select("id")
    .single();
  if (error || !data) redirect(`/pesan?error=${enc("Percakapan gagal dibuat. Coba lagi.")}`);
  redirect(`/pesan/${data!.id}`);
}

export async function kirimPesan(formData: FormData) {
  const { supabase, user } = await requireUser();
  const conversationId = String(formData.get("conversation_id"));
  const content = String(formData.get("content") ?? "").trim();
  if (!content) return;
  await supabase
    .from("messages")
    .insert({ conversation_id: conversationId, sender_id: user.id, content });
  revalidatePath(`/pesan/${conversationId}`);
}
