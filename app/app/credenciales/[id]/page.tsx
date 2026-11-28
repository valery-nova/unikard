"use client";

import { Suspense, use, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ExternalLink, ShieldCheck } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { QrCodeImage } from "@/components/qr-code";
import { GlassCard } from "@/components/glass-card";
import { ConnectGate } from "@/components/connect-gate";
import { StatusBadge, type VerifyState } from "@/components/status-badge";
import { useUnikardSession } from "@/lib/demo-context";
import { useCredentialDetail, fetchOnchainState } from "@/lib/verify-client";
import { DEMO_CREDENTIALS } from "@/lib/demo-data";

function CredencialDetailContent({ id }: { id: string }) {
  const { isConnectedOrDemo } = useUnikardSession();
  const { credential, loading } = useCredentialDetail(id);
  const [state, setState] = useState<VerifyState>("loading");

  useEffect(() => {
    if (!credential) return;
    const isDemoCred = DEMO_CREDENTIALS.some((d) => d.credential_id === credential.credential_id);
    if (isDemoCred) {
      Promise.resolve("valid" as VerifyState).then(setState);
    } else {
      fetchOnchainState(credential).then(setState);
    }
  }, [credential]);

  if (!isConnectedOrDemo) {
    return <ConnectGate title="Conecta tu wallet para ver la credencial" />;
  }

  if (loading) return <Skeleton className="h-64 w-full rounded-2xl bg-slate/40" />;
  if (!credential) {
    return (
      <GlassCard className="p-5 text-sm text-cloud/65">Credencial no encontrada.</GlassCard>
    );
  }

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const verifyUrl = `${origin}/verificar/${credential.credential_id}`;
  const txUrl = `https://explorer.solana.com/tx/${credential.tx_signature}?cluster=devnet`;

  return (
    <div className="space-y-4">
      <Link
        href="/app/credenciales"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-cloud/70 hover:text-mint"
      >
        <ArrowLeft className="h-4 w-4" /> Volver a credenciales
      </Link>

      <header className="flex items-center justify-between gap-2">
        <h1 className="text-lg font-bold text-cloud">{credential.title}</h1>
        <StatusBadge state={state} />
      </header>

      <GlassCard className="space-y-2.5 p-4 text-xs">
        <Row label="Tipo" value={credential.type} />
        <Row label="Emisor" value={credential.issuer_wallet} mono />
        <Row label="Estudiante" value={credential.student_wallet} mono />
        <Row label="Emitida" value={new Date(credential.issued_at).toLocaleString("es")} />
        <Row label="Vence" value={new Date(credential.expires_at).toLocaleDateString("es")} />
        <Row label="Estado" value={credential.status === "active" ? "Activa" : "Revocada"} />
        {credential.description && <Row label="Descripción" value={credential.description} />}
        <a
          href={txUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 pt-1 font-medium text-mint hover:underline"
        >
          Ver transacción en Solana Explorer <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </GlassCard>

      <GlassCard variant="mint" className="flex flex-col items-center gap-3 p-5">
        <QrCodeImage
          value={verifyUrl}
          size={190}
          darkColor="#36D9CF"
          lightColor="#10182B"
        />
        <p className="flex items-center gap-1.5 text-xs text-cloud/70">
          <ShieldCheck className="h-3.5 w-3.5 text-mint" />
          Hash SHA-256 verificado en Solana Devnet
        </p>
        <p className="max-w-full truncate font-mono text-[10px] text-cloud/45">{verifyUrl}</p>
      </GlassCard>
    </div>
  );
}

function CredencialDetailWrapper({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <CredencialDetailContent id={id} />;
}

export default function CredencialDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<Skeleton className="h-64 w-full rounded-2xl bg-slate/40" />}>
      <CredencialDetailWrapper params={params} />
    </Suspense>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="shrink-0 text-cloud/50">{label}</span>
      <span className={`text-right text-cloud/95 ${mono ? "font-mono text-[11px] break-all" : ""}`}>
        {value}
      </span>
    </div>
  );
}
