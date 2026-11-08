import type { Metadata } from "next";
import { Archivo, Inter } from "next/font/google";
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Coba Coba Run 2026",
  description:
    "Daftar untuk Coba Coba Run 2026, lari 5K, 10K, Half Marathon, dan Full Marathon di GBK Jakarta.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={`${archivo.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-paper font-sans text-carbon antialiased">
        {children}
      </body>
    </html>
  );
}
