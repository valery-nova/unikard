import Link from "next/link";
import { WalletButton } from "@/components/wallet-button";
import { BrandLogo } from "@/components/brand-logo";
import { GlassCard } from "@/components/glass-card";
import { QrCode, GraduationCap, Gift, ShieldCheck, ScanLine, ArrowRight } from "lucide-react";

export default function LandingPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pb-10">
      <header className="flex items-center justify-between py-5">
        <BrandLogo size="md" />
        <WalletButton />
      </header>

      <section className="flex flex-1 flex-col justify-center gap-6 py-6">
        <div className="space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-mint/40 bg-mint/10 px-3 py-1 text-[11px] font-semibold text-mint">
            <ShieldCheck className="h-3.5 w-3.5" />
            Solana Devnet + Supabase
          </span>
          <h1 className="text-4xl font-bold leading-tight text-cloud">
            Your identity.
            <br />
            <span className="bg-gradient-to-r from-electric via-mint to-cloud bg-clip-text text-transparent">
              Always with you.
            </span>
          </h1>
          <p className="text-sm leading-relaxed text-cloud/70">
            UNIKARD convierte tu carnet estudiantil, becas y logros académicos en credenciales
            verificables al instante con QR dinámico y prueba criptográfica en Solana.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5 text-center">
          {[
            { icon: GraduationCap, label: "Carnet Holo" },
            { icon: QrCode, label: "QR Dinámico" },
            { icon: Gift, label: "Descuentos" },
          ].map(({ icon: Icon, label }) => (
            <GlassCard key={label} className="p-3.5">
              <Icon className="mx-auto mb-1.5 h-5 w-5 text-mint" />
              <p className="text-xs font-medium text-cloud/85">{label}</p>
            </GlassCard>
          ))}
        </div>

        <div className="space-y-2.5">
          <Link
            href="/app"
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-electric text-sm font-semibold text-cloud shadow-[0_10px_28px_rgba(103,87,245,0.4)] transition-colors hover:bg-electric/90"
          >
            Entrar a mi UNIKARD <ArrowRight className="h-4 w-4" />
          </Link>

          <div className="grid grid-cols-2 gap-2.5">
            <Link
              href="/verificar"
              className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-mint/40 bg-mint/10 text-xs font-semibold text-mint transition-colors hover:bg-mint/20"
            >
              <ScanLine className="h-4 w-4" /> Vista Verificador
            </Link>
            <Link
              href="/app/emitir"
              className="inline-flex h-11 items-center justify-center rounded-xl border border-cloud/15 bg-slate/45 text-xs font-semibold text-cloud transition-colors hover:bg-slate/65"
            >
              Panel del emisor
            </Link>
          </div>
        </div>
      </section>

      <footer className="text-center text-[11px] text-cloud/45">
        UK UNIKARD · Identidad universitaria verificable en Solana Devnet
      </footer>
    </main>
  );
}
