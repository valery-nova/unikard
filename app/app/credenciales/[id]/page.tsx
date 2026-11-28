"use client";

import { Suspense, use } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { WalletButton } from "@/components/wallet-button";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { QrCodeImage } from "@/components/qr-code";
import { StatusBadge, type VerifyState } from "@/components/status-badge";
import { useCredentialDetail } from "@/lib/verify-client";
import { fetchOnchainState } from "@/lib/verify-client";
import { useEffect, useState } from "react";
import { ExternalLink, ShieldCheck } from "lucide-react";

export default function CredencialDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<Skeleton className="h-64 w-full" />}>
      <CredencialDetail params={params} />
    </Suspense>
  );
}

function CredencialDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { connected } = useWallet();
  const { credential, loading } = useCredentialDetail(id);
  const [state, setState] = useState<VerifyState>("loading");

  useEffect(() => {
    if (credential) {
      fetchOnchainState(credential).then(setState);
    }
  }, [credential]);

  if (!connected) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Conecta tu wallet</h1>
        <WalletButton />
      </div>
    );
  }

  if (loading) return <Skeleton className="h-64 w-full" />;
  if (!credential) {
    return (
      <Card>
        <CardContent className="p-5 text-sm text-cloud/60">Credencial no encontrada.</CardContent>
      </Card>
    );
  }

  const verifyUrl = `${window.location.origin}/verificar/${credential.credential_id}`;
  const txUrl = `https://explorer.solana.com/tx/${credential.tx_signature}?cluster=devnet`;

  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between">
        <h1 className="text-xl font-bold">{credential.title}</h1>
        <StatusBadge state={state} />
      </header>

      <Card>
        <CardContent className="space-y-3 p-4 text-sm">
          <Row label="Tipo" value={credential.type} />
          <Row label="Emisor" value={credential.issuer_wallet} mono />
          <Row label="Estudiante" value={credential.student_wallet} mono />
          <Row label="Emitida" value={new Date(credential.issued_at).toLocaleString("es")} />
          <Row label="Vence" value={new Date(credential.expires_at).toLocaleDateString("es")} />
          <Row label="Estado" value={credential.status === "active" ? "Activa" : "Revocada"} />
          {credential.description && <Row label="Descripción" value={credential.description} />}
          <a href={txUrl} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-mint">
            Ver transacción en Solana Explorer <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-col items-center gap-3 p-5">
          <QrCodeImage value={verifyUrl} size={200} />
          <p className="flex items-center gap-1.5 text-xs text-cloud/50">
            <ShieldCheck className="h-3.5 w-3.5 text-mint" />
            Verificación pública: hash SHA-256 comparado con Solana Devnet
          </p>
          <p className="max-w-full truncate font-mono text-[10px] text-cloud/40">{verifyUrl}</p>
        </CardContent>
      </Card>
    </div>
  );
}

function Row({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex justify-between gap-3">
      <span className="shrink-0 text-cloud/50">{label}</span>
      <span className={`text-right ${mono ? "font-mono text-xs" : ""}`}>{value}</span>
    </div>
  );
}
