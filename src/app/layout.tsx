import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GIS Pothole Detection - Kecamatan Genuk",
  description:
    "Sistem Web-GIS Pemetaan Jalan Berlubang untuk Kecamatan Genuk. Memantau sebaran titik kerusakan jalan secara real-time.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="dark">
      <body className="min-h-screen bg-background text-foreground antialiased">
        {children}
      </body>
    </html>
  );
}
