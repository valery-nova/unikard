"use client";

import { useEffect, useState } from "react";
import { useWallet } from "@solana/wallet-adapter-react";
import { WalletButton } from "@/components/wallet-button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { QrCodeImage } from "@/components/qr-code";
import { StatusBadge, type VerifyState } from "@/components/status-badge";
import { fetchOnchainState } from "@/lib/verify-client";
import type { Credential, Profile } from "@/lib/types";
import { fetchCredentialsByStudent, fetchProfile } from "@/lib/data";
import { CreditCard } from "lucide-react";

export default function CarnetPage() {
  const { publicKey, connected } = useWallet();
  const wallet = publicKey?.toBase58() ?? null;
  const [profile, setProfile] = useState<Profile | null>(null);
  const [credential, setCredential] = useState<Credential | null>(null);
  const [state, setState] = useState<VerifyState>("loading");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!connected || !wallet) {
      setLoading(false);
      return;
    }
    setLoading(true);
    (async () => {
      const [p, creds] = await Promise.all([fetchProfile(wallet), fetchCredentialsByStudent(wallet)]);
      setProfile(p);
      const campus = creds.find((c) => c.type === "campus_id" && c.status === "active") ?? creds[0] ?? null;
      setCredential(campus);
      if (campus) {
        const s = await fetchOnchainState(campus);
        setState(s);
      } else {
        setState("notfound");
      }
      setLoading(false);
    })();
  }, [connected, wallet]);

  if (!connected) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <CreditCard className="h-12 w-12 text-electric" />
        <h1 className="text-2xl font-bold">Conecta tu wallet</h1>
        <WalletButton />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  const name = credential?.student_name || profile?.display_name || "Estudiante demo";
  const university = credential?.document?.institutionName ?? "Universidad Demo";
  const major = credential?.major || "Carrera de demostración";
  const enrollment = credential?.enrollment_id || "Matrícula demo-2026";
  const verifyUrl = credential
    ? `${typeof window !== "undefined" ? window.location.origin : ""}/verificar/${credential.credential_id}`
    : "";

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Campus ID</h1>
        <StatusBadge state={state} />
      </header>

      <Card className="overflow-hidden border-electric/40">
        <div className="bg-gradient-to-br from-electric/30 to-slate/50 p-5">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-electric text-2xl font-bold text-white">
              {name.slice(0, 1).toUpperCase()}
            </div>
            <div>
              <p className="text-xl font-bold">{name}</p>
              <p className="text-sm text-cloud/70">{university}</p>
              <p className="text-sm text-cloud/70">{major}</p>
            </div>
          </div>
        </div>
        <CardContent className="space-y-4 p-5">
          <div className="flex justify-between text-sm">
            <span className="text-cloud/50">Matrícula</span>
            <span className="font-mono">{enrollment}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-cloud/50">Estado</span>
            <span className="text-mint">{state === "valid" ? "Válida en Solana" : state === "revoked" ? "Revocada" : "Verificando"}</span>
          </div>
          {credential ? (
            <div className="flex flex-col items-center gap-2 pt-2">
              <QrCodeImage value={verifyUrl} size={200} />
              <p className="text-center text-xs text-cloud/50">
                Escanea para verificar esta credencial en Solana Devnet
              </p>
            </div>
          ) : (
            <p className="rounded-lg bg-slate/40 p-3 text-sm text-cloud/70">
              No tienes un carnet universitario emitido todavía. Un emisor autorizado puede
              crearlo desde el panel del emisor.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
