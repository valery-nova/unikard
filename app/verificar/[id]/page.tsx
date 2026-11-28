"use client";

import { Suspense, use } from "react";
import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge, type VerifyState } from "@/components/status-badge";
import { fetchCredentialById } from "@/lib/data";
import { fetchOnchainState } from "@/lib/verify-client";
import { credentialHashHex } from "@/lib/hash";
import type { Credential } from "@/lib/types";
import { BadgeCheck, ExternalLink, ShieldX } from "lucide-react";

const STATE_TEXT: Record<VerifyState, { title: string; desc: string }> = {
  valid: { title: "Credencial auténtica", desc: "El hash coincide con Solana Devnet. Emitida por un emisor autorizado, vigente y no revocada." },
  revoked: { title: "Credencial revocada", desc: "Esta credencial fue revocada por el emisor o el administrador. No debe aceptarse." },
  expired: { title: "Credencial vencida", desc: "La fecha de expiración registrada on-chain ya pasó." },
  mismatch: { title: "Hash no coincide", desc: "El contenido del documento no corresponde al hash registrado en la blockchain." },
  notfound: { title: "No encontrada en Solana", desc: "No existe una credencial con este identificador en el programa de Solana Devnet." },
  loading: { title: "Verificando…", desc: "Consultando Solana Devnet." },
};

export default function VerificarPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense
      fallback={
        <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pt-10">
          <Skeleton className="h-10 w-56" />
          <Skeleton className="mt-4 h-48 w-full" />
        </main>
      }
    >
      <VerificarContent params={params} />
    </Suspense>
  );
}

function VerificarContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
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
      const recomputed = await credentialHashHex(cred.document);
      setHashOk(recomputed === cred.content_hash);
      const s = await fetchOnchainState(cred);
      setState(s);
      setLoading(false);
    })();
  }, [id]);

  if (loading) {
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pt-10">
        <Skeleton className="h-10 w-56" />
        <Skeleton className="mt-4 h-48 w-full" />
      </main>
    );
  }

  const text = STATE_TEXT[state];
  const Icon = state === "valid" ? BadgeCheck : ShieldX;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pb-10 pt-8">
      <header className="mb-6 text-center">
        <span className="text-xl font-bold">
          UNI<span className="text-mint">KARD</span>
        </span>
        <p className="mt-1 text-sm text-cloud/50">Verificación pública de credenciales</p>
      </header>

      <Card className={state === "valid" ? "border-mint/50" : "border-red-500/40"}>
        <CardContent className="flex flex-col items-center gap-4 p-6 text-center">
          <Icon className={`h-14 w-14 ${state === "valid" ? "text-mint" : "text-red-400"}`} />
          <div>
            <h1 className="text-xl font-bold">{text.title}</h1>
            <p className="mt-1 text-sm text-cloud/60">{text.desc}</p>
          </div>

          {credential && (
            <div className="w-full space-y-2 rounded-xl bg-slate/30 p-4 text-left text-sm">
              <Row label="Credencial" value={credential.title} />
              <Row label="Tipo" value={credential.type} />
              {credential.student_name && <Row label="Estudiante" value={credential.student_name} />}
              <Row label="Institución" value={credential.document?.institutionName ?? "—"} />
              <Row label="Emitida" value={new Date(credential.issued_at).toLocaleDateString("es")} />
              <Row label="Vence" value={new Date(credential.expires_at).toLocaleDateString("es")} />
              <Row
                label="Hash del documento"
                value={hashOk === null ? "…" : hashOk ? "Coincide ✓" : "No coincide ✗"}
              />
              <Row label="Emisor (wallet)" value={`${credential.issuer_wallet.slice(0, 8)}…${credential.issuer_wallet.slice(-6)}`} mono />
              {credential.tx_signature && (
                <a
                  href={`https://explorer.solana.com/tx/${credential.tx_signature}?cluster=devnet`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-1 pt-1 text-mint"
                >
                  Ver transacción en Solana Explorer <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <p className="mt-6 text-center text-xs text-cloud/40">
        Verificado contra el programa proofpass_registry en Solana Devnet · Datos de demostración
      </p>
    </main>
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
