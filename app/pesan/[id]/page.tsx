import { notFound } from "next/navigation";
import Header from "@/components/Header";
import ChatDemo from "@/components/ChatDemo";
import { DEMO_CHATS } from "@/lib/demo";

export default function PercakapanPage({ params }: { params: { id: string } }) {
  const chat = DEMO_CHATS.find((c) => c.id === params.id);
  if (!chat) notFound();

  return (
    <>
      <Header />
      <main className="mx-auto flex min-h-[70vh] max-w-2xl flex-col px-4 py-8">
        <h1 className="font-display text-xl font-bold">{chat.nama}</h1>
        <p className="text-sm text-ink/60">Terkait: {chat.terkait}</p>
        <ChatDemo awal={chat.pesan} />
      </main>
    </>
  );
}
