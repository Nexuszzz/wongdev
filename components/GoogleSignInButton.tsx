"use client";

import { useEffect, useRef, useState } from "react";
import { GoogleIcon } from "./LoginView";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (cfg: Record<string, unknown>) => void;
          prompt: (cb?: (n: unknown) => void) => void;
        };
        oauth2: {
          initCodeClient: (cfg: Record<string, unknown>) => {
            requestCode: () => void;
          };
        };
      };
    };
  }
}

const CLIENT_ID =
  process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ??
  "81313231335-6f1hm56sgm7vspa6b3o687nsbbj5nl9b.apps.googleusercontent.com";

type Props = {
  role: string;
  label?: string;
};

/**
 * Login Google via GIS Code Client (popup).
 * redirect_uri khusus: "postmessage" — TIDAK perlu daftar di Console.
 * Hanya wajib: Authorized JavaScript origins = http://localhost:3000
 */
export default function GoogleSignInButton({ role, label = "Lanjutkan dengan Google" }: Props) {
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  const [ready, setReady] = useState(false);
  const roleRef = useRef(role);
  roleRef.current = role;

  useEffect(() => {
    const existing = document.querySelector('script[data-google-gsi="1"]') as HTMLScriptElement | null;
    if (existing) {
      if (window.google?.accounts?.oauth2) setReady(true);
      else existing.addEventListener("load", () => setReady(true));
      return;
    }
    const s = document.createElement("script");
    s.src = "https://accounts.google.com/gsi/client";
    s.async = true;
    s.defer = true;
    s.dataset.googleGsi = "1";
    s.onload = () => setReady(true);
    s.onerror = () => setErr("Gagal memuat Google Sign-In. Cek koneksi internet.");
    document.head.appendChild(s);
  }, []);

  async function finishWithCode(code: string) {
    setLoading(true);
    setErr("");
    try {
      const res = await fetch("/api/auth/google-credential", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          role: roleRef.current,
          mode: "code_popup",
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error ?? "Login Google gagal");
      window.location.href = data.redirect ?? (data.role === "employer" ? "/pemberi" : "/pekerja");
    } catch (e) {
      setErr((e as Error).message);
      setLoading(false);
    }
  }

  function onClick() {
    setErr("");
    if (!window.google?.accounts?.oauth2) {
      setErr("Google Sign-In belum siap. Tunggu sebentar lalu coba lagi.");
      return;
    }
    setLoading(true);
    try {
      const client = window.google.accounts.oauth2.initCodeClient({
        client_id: CLIENT_ID,
        scope: "openid email profile",
        ux_mode: "popup",
        // Wajib untuk popup — Google mengabaikan redirect URI biasa
        callback: (resp: { code?: string; error?: string; error_description?: string }) => {
          if (resp.error || !resp.code) {
            setErr(resp.error_description || resp.error || "Login Google dibatalkan.");
            setLoading(false);
            return;
          }
          void finishWithCode(resp.code);
        },
        error_callback: (e: { message?: string; type?: string }) => {
          setErr(e?.message || "Popup Google ditutup atau diblokir. Izinkan popup untuk situs ini.");
          setLoading(false);
        },
      });
      client.requestCode();
    } catch (e) {
      setErr((e as Error).message);
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        type="button"
        onClick={onClick}
        disabled={loading || !ready}
        className="flex w-full items-center justify-center gap-3 rounded-md border border-ink/20 bg-white px-4 py-2.5 text-sm font-medium transition-all duration-150 hover:-translate-y-0.5 hover:border-ink/40 active:translate-y-0 active:scale-[0.98] disabled:opacity-60"
      >
        <GoogleIcon />
        {loading ? "Menghubungkan Google…" : !ready ? "Memuat Google…" : label}
      </button>
      {err && (
        <p role="alert" className="mt-2 text-center text-xs text-alert">
          {err}
        </p>
      )}
    </div>
  );
}
