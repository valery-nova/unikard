"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useWallet } from "@solana/wallet-adapter-react";
import { WalletButton } from "@/components/wallet-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchCredentialsByStudent, fetchProfile } from "@/lib/data";
import type { Credential, Profile } from "@/lib/types";
import { Award, ArrowRight, CreditCard, Gift } from "lucide-react";

export default function DashboardPage() {
  const { publicKey, connected } = useWallet();
  const wallet = publicKey?.toBase58() ?? null;
  const [profile, setProfile] = useState<Profile | null>(null);
  const [credentials, setCredentials] = useState<Credential[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!connected || !wallet) {
      setLoading(false);
      return;
    }
    setLoading(true);
    Promise.all([fetchProfile(wallet), fetchCredentialsByStudent(wallet)])
      .then(([p, c]) => {
        setProfile(p);
        setCredentials(c);
      })
      .finally(() => setLoading(false));
  }, [connected, wallet]);

  if (!connected) {
    return (
      <div className="flex flex-col items-center gap-4 py-16 text-center">
        <CreditCard className="h-12 w-12 text-electric" />
        <h1 className="text-2xl font-bold">Conecta tu wallet</h1>
        <p className="text-cloud/60">Necesitas una wallet de Solana para ver tu UNIKARD.</p>
        <WalletButton />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-24 w-full" />
      </div>
    );
  }

  const active = credentials.filter((c) => c.status === "active").length;

  return (
    <div className="space-y-5">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-sm text-cloud/50">Hola</p>
          <h1 className="text-2xl font-bold">{profile?.display_name ?? "Estudiante demo"}</h1>
        </div>
        <WalletButton />
      </header>

      <Link href="/app/carnet">
        <Card className="border-mint/40 bg-gradient-to-br from-electric/25 to-slate/40">
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="text-xs uppercase tracking-wide text-mint">Tu carnet digital</p>
              <p className="text-lg font-semibold">UNIKARD Campus ID</p>
            </div>
            <CreditCard className="h-8 w-8 text-mint" />
          </CardContent>
        </Card>
      </Link>

      <div className="grid grid-cols-2 gap-3">
        <Card>
          <CardContent className="p-4">
            <Award className="mb-2 h-5 w-5 text-electric" />
            <p className="text-2xl font-bold">{credentials.length}</p>
            <p className="text-xs text-cloud/60">Credenciales ({active} activas)</p>
          </CardContent>
        </Card>
        <Link href="/app/beneficios">
          <Card className="h-full">
            <CardContent className="p-4">
              <Gift className="mb-2 h-5 w-5 text-mint" />
              <p className="text-2xl font-bold">Beneficios</p>
              <p className="text-xs text-cloud/60">Ver catálogo</p>
            </CardContent>
          </Card>
        </Link>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Logros recientes</h2>
          <Link href="/app/credenciales" className="flex items-center gap-1 text-sm text-mint">
            Ver todos <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        {credentials.length === 0 ? (
          <Card>
            <CardContent className="p-4 text-sm text-cloud/60">
              Aún no tienes credenciales. Cuando un emisor autorizado te emita una, aparecerá aquí
              con su prueba en Solana.
            </CardContent>
          </Card>
        ) : (
          credentials.slice(0, 3).map((c) => (
            <Link key={c.id} href={`/app/credenciales/${c.credential_id}`}>
              <Card className="transition-colors hover:border-electric/60">
                <CardContent className="flex items-center justify-between p-3">
                  <div>
                    <p className="font-medium">{c.title}</p>
                    <p className="text-xs text-cloud/50">
                      {new Date(c.issued_at).toLocaleDateString("es")} · {c.status === "active" ? "Activa" : "Revocada"}
                    </p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-cloud/40" />
                </CardContent>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
