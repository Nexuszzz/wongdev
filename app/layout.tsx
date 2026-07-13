import type { Metadata } from "next";
import { Archivo, Public_Sans, Space_Mono } from "next/font/google";
import "./globals.css";

const archivo = Archivo({ subsets: ["latin"], variable: "--font-display" });
const publicSans = Public_Sans({ subsets: ["latin"], variable: "--font-body" });
const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "JAGA — Catatan Kerja yang Sah",
  description:
    "JAGA mencatat setiap pekerjaan informal — upah, durasi, dan penilaian — sebagai buku kerja yang sah dan permanen.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${archivo.variable} ${publicSans.variable} ${spaceMono.variable}`}
    >
      <body className="min-h-screen bg-paper font-body text-ink antialiased">
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.getItem("tema")==="dark")document.documentElement.classList.add("dark")}catch(e){}`,
          }}
        />
        {children}
      </body>
    </html>
  );
}
