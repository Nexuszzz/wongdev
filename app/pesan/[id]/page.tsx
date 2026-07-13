import { notFound } from "next/navigation";
import AppShell from "@/components/AppShell";
import BackButton from "@/components/BackButton";
import ChatDemo from "@/components/ChatDemo";
import { DEMO_CHATS } from "@/lib/demo";

export default function PercakapanPage({ params }: { params: { id: string } }) {
  const chat = DEMO_CHATS.find((c) => c.id === params.id);
  if (!chat) notFound();

  return (
    <AppShell peran="pekerja">
      <div className="mx-auto flex min-h-[70vh] max-w-2xl flex-col px-4 py-8 lg:px-8">
        <BackButton fallback="/pesan" label="Kembali ke Pesan" />
        <div className="mt-4 flex items-center gap-3 border-b border-ink/10 pb-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-md bg-ink font-display text-sm font-bold text-paper">
            {chat.nama.charAt(0)}
          </div>
          <div>
            <h1 className="font-display text-lg font-bold">{chat.nama}</h1>
            <p className="font-mono text-xs text-ink/50">Terkait: {chat.terkait}</p>
          </div>
        </div>
        <ChatDemo awal={chat.pesan} />
      </div>
    </AppShell>
  );
}
