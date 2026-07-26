import SignupView from "@/components/SignupView";

export const metadata = { title: "Daftar — JAGA" };

export default function DaftarPage({
  searchParams,
}: {
  searchParams: { error?: string };
}) {
  return <SignupView error={searchParams.error} />;
}
