import type { Metadata, Viewport } from "next";
import { Lora, Source_Sans_3 } from "next/font/google";
import "./globals.css";
import { RegisterSW } from "@/components/RegisterSW";
import { PrefetchGuard } from "@/components/PrefetchGuard";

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
  description: "Apoyo escolar online para secundaria en Argentina. Pago único por tema, sin suscripción.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Aprende Fácil" },
  other: { "apple-mobile-web-app-capable": "yes" },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#5B3DF5",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-AR">
      <body className={`${lora.variable} ${source.variable} antialiased`}>
        <RegisterSW />
        <PrefetchGuard />
        {children}
      </body>
    </html>
  );
}
