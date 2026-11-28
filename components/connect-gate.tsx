"use client";

import { Sparkles, ShieldCheck } from "lucide-react";
import { WalletButton } from "@/components/wallet-button";
import { BrandLogo } from "@/components/brand-logo";
import { GlassCard } from "@/components/glass-card";
import { useUnikardSession } from "@/lib/demo-context";

export function ConnectGate({ title = "Conecta tu identidad" }: { title?: string }) {
  const { enableDemo } = useUnikardSession();

  return (
    <div className="flex flex-col items-center justify-center py-10 text-center">
      <BrandLogo size="lg" showTagline className="mb-6" />

      <GlassCard variant="electric" className="w-full space-y-5 p-6">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-mint/40 bg-mint/15 text-mint">
          <ShieldCheck className="h-6 w-6" />
        </div>

        <div className="space-y-1.5">
          <h1 className="text-xl font-bold text-cloud">{title}</h1>
          <p className="text-sm text-cloud/65">
            Conecta tu wallet de Solana Devnet o explora la experiencia completa con nuestra estudiante demo.
          </p>
        </div>

        <div className="flex flex-col items-center gap-3">
          <div className="flex w-full justify-center">
            <WalletButton />
          </div>

          <div className="flex w-full items-center gap-3 text-xs text-cloud/40">
            <span className="h-px flex-1 bg-cloud/10" />
            o bien
            <span className="h-px flex-1 bg-cloud/10" />
          </div>

          <button
            type="button"
            onClick={enableDemo}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-mint/45 bg-mint/15 px-4 py-3 text-sm font-semibold text-mint transition-colors hover:bg-mint/25"
          >
            <Sparkles className="h-4 w-4" />
            Entrar en Modo Demo (Sofía Martínez)
          </button>
        </div>
      </GlassCard>
    </div>
  );
}
