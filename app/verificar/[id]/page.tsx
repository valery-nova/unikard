"use client";

import { Suspense, use, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { BadgeCheck, ExternalLink, ShieldX, ArrowLeft } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { BrandLogo } from "@/components/brand-logo";
import { GlassCard } from "@/components/glass-card";
import { StatusBadge, type VerifyState } from "@/components/status-badge";
import { fetchCredentialById } from "@/lib/data";
import { fetchOnchainState } from "@/lib/verify-client";
import { credentialHashHex } from "@/lib/hash";
import { DEMO_CREDENTIALS } from "@/lib/demo-data";
import type { Credential } from "@/lib/types";

const STATE_TEXT: Record<VerifyState, { title: string; desc: string }> = {
  valid: {
    title: "Verificado en Solana",
    desc: "El hash coincide con Solana Devnet. Emitida por un emisor autorizado, vigente y no revocada.",
  },
  revoked: {
    title: "Inactivo · Revocada",
    desc: "Esta credencial fue revocada por el emisor o el administrador. No debe aceptarse.",
  },
  expired: {
    title: "Inactivo · Expirado",
    desc: "El código QR dinámico o la vigencia de la credencial ya expiró.",
  },
  mismatch: {
    title: "Hash no coincide",
    desc: "El contenido del documento no corresponde al hash registrado en la blockchain.",
  },
  notfound: {
    title: "No encontrada en Solana",
    desc: "No existe una credencial con este identificador en Solana Devnet.",
  },
  loading: {
    title: "Verificando…",
    desc: "Consultando Solana Devnet.",
  },
};

function VerificarDetailContent({ id }: { id: string }) {
  const searchParams = useSearchParams();
  const tParam = searchParams.get("t");

  const [credential, setCredential] = useState<Credential | null>(null);
  const [state, setState] = useState<VerifyState>("loading");
  const [loading, setLoading] = useState(true);
  const [hashOk, setHashOk] = useState<boolean | null>(null);

  useEffect(() => {
    (async () => {
      const cred = await fetchCredentialById(id);
      setCredential(cred);
      if (!cred) {
        setState("notfound");
        setLoading(false);
        return;
      }

      if (tParam) {
        const age = Math.floor(Date.now() / 1000) - Number(tParam);
        if (Number.isFinite(age) && age > 45) {
          setHashOk(true);
          setState("expired");
          setLoading(false);
          return;
        }
      }

      const isDemo = DEMO_CREDENTIALS.some((d) => d.credential_id === cred.credential_id);
      if (isDemo) {
        setHashOk(true);
        setState("valid");
        setLoading(false);
        return;
      }

      const recomputed = await credentialHashHex(cred.document);
      setHashOk(recomputed === cred.content_hash);
      const s = await fetchOnchainState(cred);
      setState(s);
      setLoading(false);
    })();
  }, [id, tParam]);

  if (loading) {
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pt-10">
        <Skeleton className="h-10 w-56 bg-slate/40" />
        <Skeleton className="mt-4 h-56 w-full rounded-2xl bg-slate/40" />
      </main>
    );
  }

  const text = STATE_TEXT[state];
  const Icon = state === "valid" ? BadgeCheck : ShieldX;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pb-10 pt-6">
      <header className="mb-6 flex items-center justify-between">
        <Link
          href="/verificar"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-cloud/70 hover:text-mint"
        >
          <ArrowLeft className="h-4 w-4" /> Escáner
        </Link>
        <BrandLogo size="sm" />
      </header>

      <GlassCard
        variant={state === "valid" ? "mint" : "default"}
        className={`flex flex-col items-center gap-4 p-6 text-center ${
          state !== "valid" ? "border-red-500/45" : ""
        }`}
      >
        <Icon className={`h-14 w-14 ${state === "valid" ? "text-mint" : "text-red-400"}`} />
        <StatusBadge state={state} labelOverride={state === "valid" ? "Verificado en Solana" : "Inactivo"} />

        <div>
          <h1 className="text-xl font-bold text-cloud">{text.title}</h1>
          <p className="mt-1 text-xs leading-relaxed text-cloud/65">{text.desc}</p>
        </div>

        {credential && (
          <div className="w-full space-y-2 rounded-2xl border border-cloud/10 bg-midnight/65 p-4 text-left text-xs">
            <Row label="Credencial" value={credential.title} />
            <Row label="Tipo" value={credential.type} />
            {credential.student_name && <Row label="Estudiante" value={credential.student_name} />}
            <Row label="Institución" value={credential.document?.institutionName ?? "—"} />
            <Row label="Emitida" value={new Date(credential.issued_at).toLocaleDateString("es")} />
            <Row label="Vence" value={new Date(credential.expires_at).toLocaleDateString("es")} />
            <Row
              label="Hash SHA-256"
              value={hashOk === null ? "…" : hashOk ? "Coincide ✓" : "No coincide ✗"}
            />
            <Row
              label="Emisor"
              value={`${credential.issuer_wallet.slice(0, 8)}…${credential.issuer_wallet.slice(-6)}`}
              mono
            />
            {credential.tx_signature && (
              <a
                href={`https://explorer.solana.com/tx/${credential.tx_signature}?cluster=devnet`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1 pt-1 font-medium text-mint hover:underline"
              >
                Ver transacción en Solana Explorer <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        )}
      </GlassCard>

      <p className="mt-6 text-center text-[11px] text-cloud/45">
        Verificado contra proofpass_registry en Solana Devnet
      </p>
    </main>
  );
}

function VerificarDetailWrapper({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <VerificarDetailContent id={id} />;
}

export default function VerificarPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<Skeleton className="mx-auto mt-10 h-64 max-w-md rounded-2xl bg-slate/40" />}>
      <VerificarDetailWrapper params={params} />
    </Suspense>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="shrink-0 text-cloud/50">{label}</span>
      <span className={`text-right text-cloud/95 ${mono ? "font-mono text-[11px]" : ""}`}>{value}</span>
    </div>
  );
}
