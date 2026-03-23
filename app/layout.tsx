import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Karaoke Smart App",
  description: "Pide tu canción desde la mesa",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}