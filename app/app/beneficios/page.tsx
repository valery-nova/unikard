"use client";

import { useEffect, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { WalletButton } from "@/components/wallet-button";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchBenefits, fetchCredentialsByStudent } from "@/lib/data";
import type { Benefit, Credential } from "@/lib/types";
import { createBrowserClient } from "@/lib/supabase/client";
import { CheckCircle2, CreditCard, Gift, Percent } from "lucide-react";

export default function BeneficiosPage() {
  const { publicKey, connected } = useWallet();
  const wallet = publicKey?.toBase58() ?? null;
  const [benefits, setBenefits] = useState<Benefit[]>([]);
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [selectedBenefit, setSelectedBenefit] = useState<string | null>(null);
  const [selectedCredential, setSelectedCredential] = useState("");
  const [loading, setLoading] = useState(true);
  const [redeeming, setRedeeming] = useState(false);
  const [message, setMessage] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [redeemed, setRedeemed] = useState<Set<string>>(new Set());

  useEffect(() => {
    (async () => {
      const b = await fetchBenefits();
      setBenefits(b);
      if (wallet) {
        const c = await fetchCredentialsByStudent(wallet);
        setCredentials(c.filter((x) => x.status === "active"));
      }
      setLoading(false);
    })();
  }, [wallet]);

  if (!connected) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <CreditCard className="h-12 w-12 text-electric" />
        <h1 className="text-2xl font-bold">Conecta tu wallet</h1>
        <WalletButton />
      </div>
    );
  }

  async function redeem(benefitId: string) {
    if (!wallet) return;
    setRedeeming(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/benefits/${benefitId}/redeem`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentWallet: wallet,
          credentialId: selectedCredential || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Error al canjear");
      setMessage({ type: "ok", text: "Beneficio canjeado correctamente. Muéstralo en el comercio." });
      setRedeemed((prev) => new Set(prev).add(benefitId));
      setSelectedBenefit(null);
    } catch (e) {
      setMessage({ type: "err", text: e instanceof Error ? e.message : "Error al canjear" });
    } finally {
      setRedeeming(false);
    }
  }

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl font-bold">Beneficios</h1>
        <p className="text-sm text-cloud/50">Descuentos para estudiantes con UNIKARD</p>
      </header>

      {message && (
        <div
          className={`rounded-xl p-3 text-sm ${
            message.type === "ok" ? "bg-mint/15 text-mint" : "bg-red-500/15 text-red-400"
          }`}
        >
          {message.text}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : benefits.length === 0 ? (
        <Card>
          <CardContent className="p-5 text-sm text-cloud/60">No hay beneficios disponibles.</CardContent>
        </Card>
      ) : (
        benefits.map((b) => (
          <Card key={b.id}>
            <CardContent className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-semibold">{b.title}</p>
                  <p className="text-sm text-cloud/60">{b.merchant}</p>
                </div>
                <div className="flex items-center gap-1 rounded-lg bg-electric/20 px-2.5 py-1 text-sm font-bold text-cloud">
                  <Percent className="h-3.5 w-3.5 text-mint" />
                  {b.discount_type === "percent" ? `${b.discount_value}%` : `$${b.discount_value}`}
                </div>
              </div>
              <p className="text-sm text-cloud/70">{b.description}</p>
              {b.conditions && <p className="text-xs text-cloud/50">{b.conditions}</p>}

              {redeemed.has(b.id) ? (
                <div className="flex items-center gap-2 text-sm text-mint">
                  <CheckCircle2 className="h-4 w-4" /> Canjeado
                </div>
              ) : selectedBenefit === b.id ? (
                <div className="space-y-2">
                  <select
                    className="w-full rounded-lg border border-slate bg-midnight px-3 py-2 text-sm"
                    value={selectedCredential}
                    onChange={(e) => setSelectedCredential(e.target.value)}
                  >
                    <option value="">Sin credencial específica</option>
                    {credentials.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => redeem(b.id)} disabled={redeeming}>
                      {redeeming ? "Canjeando…" : "Confirmar canje"}
                    </Button>
                    <Button size="sm" variant="ghost" onClick={() => setSelectedBenefit(null)}>
                      Cancelar
                    </Button>
                  </div>
                </div>
              ) : (
                <Button size="sm" variant="secondary" onClick={() => setSelectedBenefit(b.id)}>
                  <Gift className="mr-1.5 h-4 w-4" /> Canjear
                </Button>
              )}
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
