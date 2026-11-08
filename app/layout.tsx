import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Coba Coba Run",
  description: "Workspace coba-coba-run project",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
