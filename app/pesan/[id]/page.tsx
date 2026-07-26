import { notFound, redirect } from "next/navigation";
import AppShell from "@/components/AppShell";
import BackButton from "@/components/BackButton";
import ChatPanel from "@/components/ChatPanel";
import {
  apiFetch,
  getMe,
  inisialDariNama,
  type Conversation,
  type Message,
} from "@/lib/api";

export default async function PercakapanPage({ params }: { params: { id: string } }) {
  const me = await getMe();
  if (!me) redirect("/masuk");

  const [listRes, msgRes] = await Promise.all([
    apiFetch<Conversation[]>("/api/conversations"),
    apiFetch<Message[]>(`/api/conversations/${params.id}/messages`),
  ]);

  if (!listRes.ok) notFound();
  const conv = listRes.data.find((c) => c.id === params.id);
  if (!conv || !msgRes.ok) notFound();

  const peran: "pekerja" | "pemberi" = me.role === "employer" ? "pemberi" : "pekerja";
  const lawan = me.id === conv.employer_id ? conv.worker_name : conv.employer_name;
  const nama = me.full_name ?? "Pengguna";

  return (
    <AppShell
      peran={peran}
      profil={{ inisial: inisialDariNama(nama), nama, sub: "Pesan" }}
    >
      <div className="mx-auto flex min-h-[70vh] max-w-2xl flex-col px-4 py-8 lg:px-8">
        <BackButton fallback="/pesan" label="Kembali ke Pesan" />
        <div className="mt-4 flex items-center gap-3 border-b border-ink/10 pb-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ink font-display text-sm font-bold text-paper">
            {(lawan ?? "?").charAt(0)}
          </div>
          <div>
            <h1 className="font-display text-lg font-bold">{lawan}</h1>
            {conv.job_title && (
              <p className="font-mono text-xs text-ink/50">Terkait: {conv.job_title}</p>
            )}
          </div>
        </div>
        <ChatPanel conversationId={conv.id} meId={me.id} initial={msgRes.data} />
      </div>
    </AppShell>
  );
}
