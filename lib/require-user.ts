import { redirect } from "next/navigation";
import { getMe, type Profile } from "@/lib/api";

/** Pastikan login; opsional cek profil lengkap (nama + role). */
export async function requireUser(opts?: {
  role?: "worker" | "employer";
  needProfile?: boolean;
}): Promise<Profile> {
  const me = await getMe();
  if (!me) redirect("/masuk?error=" + encodeURIComponent("Silakan masuk dulu."));

  if (opts?.role && me.role && me.role !== opts.role) {
    redirect(me.role === "employer" ? "/pemberi" : "/pekerja");
  }

  if (opts?.needProfile !== false) {
    const incomplete = !me.full_name?.trim() || !me.role;
    if (incomplete) {
      const role = me.role ?? opts?.role ?? "worker";
      redirect(`/onboarding?role=${role}`);
    }
  }

  return me;
}
