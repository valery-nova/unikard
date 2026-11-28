import Link from "next/link";
import { Button } from "@/components/ui/button";
import { WalletButton } from "@/components/wallet-button";
import { BadgeCheck, QrCode, GraduationCap, Gift, ShieldCheck } from "lucide-react";

export default function LandingPage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pb-10">
      <header className="flex items-center justify-between py-5">
        <span className="text-xl font-bold tracking-tight">
          UNI<span className="text-mint">KARD</span>
        </span>
        <WalletButton />
      </header>

      <section className="flex flex-1 flex-col justify-center gap-6 py-8">
        <div className="space-y-3">
          <BadgeCheck className="h-10 w-10 text-mint" />
          <h1 className="text-4xl font-bold leading-tight">
            Tu identidad universitaria.
            <br />
            Tus logros. Tus beneficios.
          </h1>
          <p className="text-cloud/70">
            UNIKARD convierte tus credenciales en pruebas verificables en Solana. Emite,
            comparte y verifica sin intermediarios.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 text-center">
          {[
            { icon: GraduationCap, label: "Carnet digital" },
            { icon: QrCode, label: "QR verificable" },
            { icon: Gift, label: "Beneficios" },
          ].map(({ icon: Icon, label }) => (
            <div key={label} className="rounded-2xl border border-slate/60 bg-slate/30 p-3">
              <Icon className="mx-auto mb-1 h-5 w-5 text-electric" />
              <p className="text-xs text-cloud/80">{label}</p>
            </div>
          ))}
        </div>

        <div className="space-y-3">
          <Link
            href="/app"
            className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-primary text-base font-medium text-primary-foreground transition-colors hover:bg-primary/80"
          >
            Entrar a mi UNIKARD
          </Link>
          <Link
            href="/app/emitir"
            className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-secondary text-base font-medium text-secondary-foreground transition-colors hover:bg-secondary/80"
          >
            Panel del emisor
          </Link>
          <p className="flex items-center justify-center gap-1.5 text-xs text-cloud/50">
            <ShieldCheck className="h-3.5 w-3.5 text-mint" />
            Red de demostración: Solana Devnet
          </p>
        </div>
      </section>

      <footer className="text-center text-xs text-cloud/40">
        Hackathon Dev3pack · Demo con datos de demostración
      </footer>
    </main>
  );
}
