// Klien API server-side: baca cookie JWT lalu panggil Express.
import { cookies } from "next/headers";

const API = process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export type Profile = {
  id: string;
  role: "worker" | "employer" | null;
  full_name: string | null;
  phone: string | null;
  email?: string | null;
  avatar_url: string | null;
  verified_status: "unverified" | "pending" | "verified";
  location_text?: string | null;
  radius_km?: number;
  categories?: { category: string; competency_score: number | null }[];
};

export type Job = {
  id: string;
  employer_id: string;
  title: string;
  category: string;
  description: string | null;
  location_text: string | null;
  wage_offered: number;
  wage_min?: number | null;
  wage_max?: number | null;
  status: string;
  created_at: string;
  employer_name?: string;
  employer_verified?: string;
  application_count?: number;
};

export type Application = {
  id: string;
  job_id: string;
  worker_id: string;
  status: string;
  created_at: string;
  job_title?: string;
  category?: string;
  wage_offered?: number;
  employer_name?: string;
  worker_name?: string;
  worker_verified?: string;
  agreement_id?: string | null;
  agreement_code?: string | null;
  agreed_wage?: number | null;
  agreement_status?: string | null;
  start_date?: string | null;
};

export type WorkerPublic = {
  id: string;
  full_name: string;
  verified_status: string;
  location_text: string | null;
  categories: string[];
  rating_avg: number | null;
  entry_count: number;
  avatar_url: string | null;
  jejak?: {
    agreement_code: string;
    title: string;
    date: string;
    wage: number;
  }[];
};

export type Agreement = {
  id: string;
  application_id: string;
  agreement_code: string;
  agreed_wage: number;
  duration: string | null;
  start_date: string | null;
  status: string;
  created_at: string;
  worker_id: string;
  employer_id: string;
  job_id: string;
  job_title: string;
  worker_name: string;
  employer_name: string;
};

export type Conversation = {
  id: string;
  employer_id: string;
  worker_id: string;
  job_id: string | null;
  employer_name: string;
  worker_name: string;
  job_title: string | null;
};

export type Message = {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  created_at: string;
  read_at: string | null;
};

function token() {
  return cookies().get("jaga_token")?.value ?? null;
}

export async function apiFetch<T = unknown>(
  path: string,
  options: RequestInit = {}
): Promise<{ ok: true; data: T } | { ok: false; error: string; status: number }> {
  const t = token();
  try {
    const res = await fetch(`${API}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(t ? { Authorization: `Bearer ${t}` } : {}),
        ...(options.headers ?? {}),
      },
      cache: "no-store",
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        ok: false,
        error: (data as { error?: string }).error ?? `HTTP ${res.status}`,
        status: res.status,
      };
    }
    return { ok: true, data: data as T };
  } catch {
    return {
      ok: false,
      error: "Tidak bisa menghubungi server. Pastikan backend berjalan di port 4000.",
      status: 0,
    };
  }
}

export async function getMe(): Promise<Profile | null> {
  if (!token()) return null;
  const res = await apiFetch<Profile>("/api/auth/me");
  return res.ok ? res.data : null;
}

export function inisialDariNama(nama: string | null | undefined) {
  if (!nama?.trim()) return "?";
  const parts = nama.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
