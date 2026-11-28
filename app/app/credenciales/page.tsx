"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useWallet } from "@solana/wallet-adapter-react";
import { WalletButton } from "@/components/wallet-button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { StatusBadge, type VerifyState } from "@/components/status-badge";
import { fetchCredentialsByStudent } from "@/lib/data";
import { fetchOnchainStateBatch } from "@/lib/verify-client";
import type { Credential } from "@/lib/types";
import { ArrowRight, CreditCard } from "lucide-react";

const TYPE_LABELS: Record<string, string> = {
  campus_id: "Carnet universitario",
  hackathon: "Hackathon",
  course: "Curso",
  workshop: "Taller",
  event: "Evento",
};

export default function CredencialesPage() {
  const { publicKey, connected } = useWallet();
  const wallet = publicKey?.toBase58() ?? null;
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [states, setStates] = useState<Record<string, VerifyState>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!connected || !wallet) {
      setLoading(false);
      return;
    }
    setLoading(true);
    (async () => {
      const creds = await fetchCredentialsByStudent(wallet);
      setCredentials(creds);
      const batch = await fetchOnchainStateBatch(creds);
      setStates(batch);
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

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl font-bold">Mis logros</h1>
        <p className="text-sm text-cloud/50">Credenciales verificables en Solana</p>
      </header>

      {loading ? (
        <div className="space-y-3">
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      ) : credentials.length === 0 ? (
        <Card>
          <CardContent className="p-5 text-sm text-cloud/60">
            No tienes credenciales todavía. Las credenciales que te emitan aparecerán aquí.
          </CardContent>
        </Card>
      ) : (
        credentials.map((c) => (
          <Link key={c.id} href={`/app/credenciales/${c.credential_id}`}>
            <Card className="transition-colors hover:border-electric/60">
              <CardContent className="flex items-center justify-between gap-3 p-4">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{c.title}</p>
                  <p className="text-xs text-cloud/50">
                    {TYPE_LABELS[c.type] ?? c.type} · {new Date(c.issued_at).toLocaleDateString("es")}
                  </p>
                  <div className="mt-1.5">
                    <StatusBadge state={states[c.credential_id] ?? "loading"} />
                  </div>
                </div>
                <ArrowRight className="h-5 w-5 shrink-0 text-cloud/40" />
              </CardContent>
            </Card>
          </Link>
        ))
      )}
    </div>
  );
}
