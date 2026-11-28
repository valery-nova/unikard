"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Gift, Percent, QrCode, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { GlassCard } from "@/components/glass-card";
import { ConnectGate } from "@/components/connect-gate";
import { useUnikardSession } from "@/lib/demo-context";
import { fetchBenefits, fetchCredentialsByStudent } from "@/lib/data";
import { DEMO_WALLET } from "@/lib/demo-data";
import type { Benefit, Credential } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function BeneficiosPage() {
  const { activeWallet, isConnectedOrDemo, openQr } = useUnikardSession();
  const [benefits, setBenefits] = useState<Benefit[]>([]);
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("todos");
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
      if (activeWallet) {
        const c = await fetchCredentialsByStudent(activeWallet);
        setCredentials(c.filter((x) => x.status === "active"));
      }
      setLoading(false);
    })();
  }, [activeWallet]);

  if (!isConnectedOrDemo) {
    return <ConnectGate title="Conecta tu wallet para ver descuentos" />;
  }

  const categories = ["todos", ...Array.from(new Set(benefits.map((b) => b.category)))];
  const filtered =
    selectedCategory === "todos"
      ? benefits
      : benefits.filter((b) => b.category === selectedCategory);

  async function redeem(benefitId: string) {
    if (!activeWallet) return;
    setRedeeming(true);
    setMessage(null);
    try {
      if (activeWallet === DEMO_WALLET) {
        await new Promise((r) => setTimeout(r, 350));
        setMessage({
          type: "ok",
          text: "Beneficio activado. Muestra tu QR dinámico en el comercio.",
        });
        setRedeemed((prev) => new Set(prev).add(benefitId));
        setSelectedBenefit(null);
        return;
      }

      const res = await fetch(`/api/benefits/${benefitId}/redeem`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentWallet: activeWallet,
          credentialId: selectedCredential || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Error al canjear");
      setMessage({
        type: "ok",
        text: "Beneficio canjeado correctamente. Muéstralo en el comercio.",
      });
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
      <header className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.15em] text-mint">Red de Aliados</p>
          <h1 className="text-xl font-bold text-cloud">Descuentos y Beneficios</h1>
        </div>
        <Tag className="h-5 w-5 text-mint" />
      </header>

      {/* Category pills */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1 text-xs font-medium capitalize transition-colors",
              selectedCategory === cat
                ? "border-mint/60 bg-mint/15 text-mint"
                : "border-cloud/10 bg-slate/35 text-cloud/65 hover:text-cloud"
            )}
          >
            {cat}
          </button>
        ))}
      </div>

      {message && (
        <div
          className={cn(
            "rounded-2xl border p-3 text-xs",
            message.type === "ok"
              ? "border-mint/40 bg-mint/15 text-mint"
              : "border-red-500/40 bg-red-500/15 text-red-300"
          )}
        >
          {message.text}
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-28 w-full rounded-2xl bg-slate/40" />
          <Skeleton className="h-28 w-full rounded-2xl bg-slate/40" />
        </div>
      ) : filtered.length === 0 ? (
        <GlassCard className="p-5 text-sm text-cloud/65">
          No hay beneficios disponibles en esta categoría.
        </GlassCard>
      ) : (
        <div className="space-y-3">
          {filtered.map((b) => (
            <GlassCard key={b.id} className="space-y-3 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-mint">
                    {b.category}
                  </span>
                  <p className="font-semibold text-cloud">{b.title}</p>
                  <p className="text-xs text-cloud/60">{b.merchant}</p>
                </div>
                <div className="flex items-center gap-1 rounded-xl border border-electric/40 bg-electric/20 px-2.5 py-1 text-sm font-bold text-cloud">
                  <Percent className="h-3.5 w-3.5 text-mint" />
                  {b.discount_type === "percent" ? `${b.discount_value}%` : `$${b.discount_value}`}
                </div>
              </div>

              <p className="text-xs leading-relaxed text-cloud/75">{b.description}</p>
              {b.conditions && <p className="text-[11px] text-cloud/50">{b.conditions}</p>}

              {redeemed.has(b.id) ? (
                <div className="flex items-center justify-between rounded-xl border border-mint/35 bg-mint/10 px-3 py-2">
                  <span className="flex items-center gap-1.5 text-xs font-semibold text-mint">
                    <CheckCircle2 className="h-4 w-4" /> Canjeado
                  </span>
                  <button
                    type="button"
                    onClick={() => openQr()}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-cloud hover:text-mint"
                  >
                    <QrCode className="h-3.5 w-3.5 text-mint" /> Mostrar QR
                  </button>
                </div>
              ) : selectedBenefit === b.id ? (
                <div className="space-y-2 pt-1">
                  <select
                    className="w-full rounded-xl border border-cloud/15 bg-midnight/80 px-3 py-2 text-xs text-cloud"
                    value={selectedCredential}
                    onChange={(e) => setSelectedCredential(e.target.value)}
                  >
                    <option value="">Usar carnet universitario activo</option>
                    {credentials.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => redeem(b.id)}
                      disabled={redeeming}
                      className="flex-1 bg-electric hover:bg-electric/90"
                    >
                      {redeeming ? "Canjeando…" : "Confirmar canje"}
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setSelectedBenefit(null)}
                    >
                      Cancelar
                    </Button>
                  </div>
                </div>
              ) : (
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setSelectedBenefit(b.id)}
                  className="w-full border border-cloud/10 bg-slate/60 text-cloud hover:border-mint/40"
                >
                  <Gift className="mr-1.5 h-4 w-4 text-mint" /> Activar beneficio
                </Button>
              )}
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}
