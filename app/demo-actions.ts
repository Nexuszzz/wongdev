"use server";

// Mode demo frontend: aksi hanya berpindah halaman, tanpa backend.
import { redirect } from "next/navigation";

export async function masukDemo(formData: FormData) {
  const role = String(formData.get("role") ?? "worker");
  redirect(role === "employer" ? "/pemberi" : "/pekerja");
}

export async function daftarDemo(formData: FormData) {
  const role = String(formData.get("role") ?? "worker");
  redirect(`/onboarding?role=${role}`);
}

export async function profilDemo(formData: FormData) {
  const role = String(formData.get("role") ?? "worker");
  redirect(role === "employer" ? "/pemberi" : "/pekerja");
}

export async function terbitkanDemo() {
  redirect("/pemberi?sukses=" + encodeURIComponent("Lowongan diterbitkan"));
}
