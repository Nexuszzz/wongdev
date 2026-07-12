import { notFound, redirect } from "next/navigation";
import Header from "@/components/Header";
import { kirimPesan } from "@/app/actions";
import { Button, Input } from "@/components/ui";
import { createClient } from "@/lib/supabase/server";

export default async function PercakapanPage({ params }: { params: { id: string } }) {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/masuk");

  const { data: conv } = await supabase
    .from("conversations")
    .select(
      "id, employer:profiles!conversations_employer_id_fkey(id, full_name), worker:profiles!conversations_worker_id_fkey(id, full_name), job:jobs(title)"
    )
    .eq("id", params.id)
    .single();
  if (!conv) notFound();

  const other = (conv as any).employer?.id === user.id ? (conv as any).worker : (conv as any).employer;

  const { data: messages } = await supabase
    .from("messages")
    .select("*")
    .eq("conversation_id", conv.id)
    .order("created_at");

  return (
    <>
      <Header />
      <main className="mx-auto flex min-h-[70vh] max-w-2xl flex-col px-4 py-8">
        <h1 className="font-display text-xl font-bold">{other?.full_name ?? "Percakapan"}</h1>
        {(conv as any).job?.title && (
          <p className="text-sm text-ink/60">Terkait: {(conv as any).job.title}</p>
        )}

        <div className="mt-4 flex-1 space-y-2 rounded-lg border border-ink/15 bg-white p-4">
          {(messages ?? []).map((m) => (
            <div
              key={m.id}
              className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
                m.sender_id === user.id
                  ? "ml-auto bg-stamp-blue text-white"
                  : "border border-ink/15 bg-paper"
              }`}
            >
              {m.content}
            </div>
          ))}
          {!messages?.length && (
            <p className="text-sm text-ink/60">
              Belum ada pesan. Tulis pesan pertama Anda di bawah.
            </p>
          )}
        </div>

        <form action={kirimPesan} className="mt-3 flex gap-2">
          <input type="hidden" name="conversation_id" value={conv.id} />
          <Input name="content" placeholder="Tulis pesan…" required autoComplete="off" />
          <Button type="submit">Kirim</Button>
        </form>
      </main>
    </>
  );
}
