import { redirect } from "next/navigation";

// Dasbor lama dipecah: pekerja dan pemberi kerja punya area sendiri.
export default function DasborPage({
  searchParams,
}: {
  searchParams: { peran?: string };
}) {
  redirect(searchParams.peran === "pemberi" ? "/pemberi" : "/pekerja");
}
