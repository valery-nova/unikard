import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SolanaProviders } from "@/lib/wallet";
import { UnikardSessionProvider } from "@/lib/demo-context";
import { MeshBackground } from "@/components/mesh-background";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "UNIKARD — Your identity. Always with you.",
  description:
    "Tu identidad universitaria, tus logros y tus beneficios. Credenciales verificables en Solana Devnet.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "UNIKARD",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#10182B",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="es"
      suppressHydrationWarning
      className={`${plusJakarta.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body suppressHydrationWarning className="min-h-full bg-midnight font-sans text-cloud">
        <MeshBackground />
        <SolanaProviders>
          <UnikardSessionProvider>{children}</UnikardSessionProvider>
        </SolanaProviders>
      </body>
    </html>
  );
}
