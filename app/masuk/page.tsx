import LoginView from "@/components/LoginView";

export const metadata = { title: "Masuk — JAGA" };

export default function MasukPage({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  return <LoginView error={searchParams.error} />;
}
