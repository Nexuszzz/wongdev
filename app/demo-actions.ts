"use server";

// Mode demo frontend: aksi hanya berpindah halaman, tanpa backend.
import { redirect } from "next/navigation";

export async function masukDemo() {
  redirect("/dasbor");
}

export async function daftarDemo() {
  redirect("/onboarding");
}

export async function profilDemo() {
  redirect("/dasbor");
}

export async function terbitkanDemo() {
  redirect("/dasbor?peran=pemberi&sukses=" + encodeURIComponent("Lowongan diterbitkan"));
}
