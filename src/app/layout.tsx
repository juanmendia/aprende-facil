import type { Metadata, Viewport } from "next";
import { Lora, Source_Sans_3 } from "next/font/google";
import "./globals.css";
import { RegisterSW } from "@/components/RegisterSW";

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin"],
});

const source = Source_Sans_3({
  variable: "--font-source",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Aprende Fácil",
  description: "Apoyo escolar online para primaria y secundaria en Argentina. Pago único por tema, sin suscripción.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Aprende Fácil" },
};

export const viewport: Viewport = {
  themeColor: "#1B2A4A",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-AR">
      <body className={`${lora.variable} ${source.variable} antialiased`}>
        <RegisterSW />
        {children}
      </body>
    </html>
  );
}
