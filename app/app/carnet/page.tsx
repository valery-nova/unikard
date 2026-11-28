"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Award, CreditCard, GraduationCap, Stamp, Tag, User } from "lucide-react";
import { motion } from "framer-motion";
import { HolographicStudentCard } from "@/components/holographic-student-card";
import { GlassCard } from "@/components/glass-card";
import { LoginScreen } from "@/components/screens/login-screen";
import { useUnikardSession } from "@/lib/demo-context";
import { MOCK_STUDENT } from "@/data/mockStudent";
import { fetchCredentialsByStudent, fetchProfile } from "@/lib/data";
import { fetchOnchainState } from "@/lib/verify-client";
import { DEMO_WALLET } from "@/lib/demo-data";
import { shortAddress } from "@/lib/config";
import type { Credential, Profile } from "@/lib/types";
import type { VerifyState } from "@/components/status-badge";

export default function CarnetPage() {
  const { authenticated, activeWallet, isDemo } = useUnikardSession();
  const [realProfile, setRealProfile] = useState<Profile | null>(null);
  const [realCredential, setRealCredential] = useState<Credential | null>(null);
  const [onchainState, setOnchainState] = useState<VerifyState>("valid");
  const [loadedFor, setLoadedFor] = useState<string | null>(null);

  useEffect(() => {
    if (!authenticated || !activeWallet || activeWallet === DEMO_WALLET) return;
    let cancelled = false;
    (async () => {
      const [p, creds] = await Promise.all([
        fetchProfile(activeWallet),
        fetchCredentialsByStudent(activeWallet),
      ]);
      if (cancelled) return;
      setRealProfile(p);
      const campus =
        creds.find((c) => c.type === "campus_id" && c.status === "active") ?? creds[0] ?? null;
      setRealCredential(campus);
      if (campus) {
        const s = await fetchOnchainState(campus);
        if (!cancelled) setOnchainState(s);
      }
      if (!cancelled) setLoadedFor(activeWallet);
    })();
    return () => {
      cancelled = true;
    };
  }, [authenticated, activeWallet]);

  if (!authenticated) {
    return <LoginScreen />;
  }

  const quickActions = [
    { href: "/app/perfil", label: "Perfil", icon: User },
    { href: "/app/credenciales", label: "Certificados", icon: GraduationCap },
    { href: "/app/credenciales?tab=becas", label: "Beca", icon: Award },
    { href: "/app/credenciales?tab=becas", label: "Descuentos", icon: Tag },
  ];

  const isLoadingReal = !isDemo && Boolean(activeWallet) && loadedFor !== activeWallet;

  const cardData = isDemo
    ? {
        credentialId: MOCK_STUDENT.certificates[0].id,
        studentName: MOCK_STUDENT.name,
        university: MOCK_STUDENT.university,
        major: MOCK_STUDENT.major,
        enrollmentId: MOCK_STUDENT.enrollmentId,
        validity: MOCK_STUDENT.validity,
        scholarshipStatus: `${MOCK_STUDENT.scholarship.name} · ${MOCK_STUDENT.scholarship.status}`,
        contentHash: MOCK_STUDENT.solana.txHash,
        pda: MOCK_STUDENT.solana.walletFull,
        txSignature: MOCK_STUDENT.solana.txSignature,
        verifyState: "valid" as const,
      }
    : realCredential
      ? {
          credentialId: realCredential.credential_id,
          studentName:
            realCredential.student_name ||
            realProfile?.display_name ||
            shortAddress(activeWallet ?? "", 4),
          avatarUrl: realProfile?.avatar_url,
          university: realCredential.document?.institutionName || "Institución Solana",
          major: realCredential.major || "Estudiante Verificado",
          enrollmentId: realCredential.enrollment_id || shortAddress(activeWallet ?? "", 6),
          validity: `${new Date(realCredential.issued_at).toLocaleDateString("es")} — ${new Date(
            realCredential.expires_at
          ).toLocaleDateString("es")}`,
          scholarshipStatus: "Credencial verificada en Solana Devnet",
          contentHash: realCredential.content_hash,
          pda: realCredential.pda,
          txSignature: realCredential.tx_signature,
          verifyState: onchainState,
        }
      : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-5"
    >
      <header className="flex items-center gap-3">
        <Link
          href="/app"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#283550]/50 text-cloud hover:border-mint/50"
          aria-label="Volver al inicio"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <h1 className="text-lg font-bold text-cloud">Mi Carnet Digital</h1>
      </header>

      {isLoadingReal ? (
        <div className="h-[430px] w-full animate-pulse rounded-[26px] bg-slate/40" />
      ) : cardData ? (
        <HolographicStudentCard data={cardData} />
      ) : (
        <GlassCard variant="electric" className="space-y-4 p-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-mint/40 bg-mint/15 text-mint">
            <CreditCard className="h-6 w-6" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-bold text-cloud">Aún no tenés un Carnet emitido</h2>
            <p className="text-xs text-cloud/65">
              Wallet conectada:{" "}
              <span className="font-mono text-mint">
                {activeWallet ? shortAddress(activeWallet, 6) : "—"}
              </span>
            </p>
            <p className="text-xs text-cloud/60">
              Un emisor autorizado puede emitir tu Campus ID on-chain desde el Panel del Emisor.
            </p>
          </div>
          <Link
            href="/app/emitir"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-electric py-3 text-xs font-semibold text-cloud hover:bg-electric/90"
          >
            <Stamp className="h-4 w-4 text-mint" />
            Ir al Panel del Emisor
          </Link>
        </GlassCard>
      )}

      <div className="space-y-2.5 pt-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-cloud/55">
          Accesos rápidos
        </p>
        <div className="flex items-center justify-between">
          {quickActions.map(({ href, label, icon: Icon }) => (
            <Link
              key={label}
              href={href}
              className="group flex flex-col items-center gap-1.5 text-center"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-[#283550]/55 text-mint transition-all group-hover:border-mint/50 group-hover:bg-mint/15">
                <Icon className="h-5 w-5" />
              </div>
              <span className="text-[11px] font-medium text-cloud/70 group-hover:text-cloud">
                {label}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
