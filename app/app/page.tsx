"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Award,
  BookOpen,
  ChevronRight,
  Clock,
  Coffee,
  Cpu,
  CreditCard,
  Dumbbell,
  FlaskConical,
  ScanLine,
  Sparkles,
  UserPlus,
} from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";
import { GlassCard } from "@/components/glass-card";
import { LoginScreen } from "@/components/screens/login-screen";
import { useUnikardSession } from "@/lib/demo-context";
import { MOCK_STUDENT } from "@/data/mockStudent";
import { fetchCredentialsByStudent, fetchProfile, fetchRecentAccesses } from "@/lib/data";
import { DEMO_WALLET, type AccessLogItem } from "@/lib/demo-data";
import { shortAddress } from "@/lib/config";
import type { Credential, Profile } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function DashboardPage() {
  const { authenticated, activeWallet, isDemo } = useUnikardSession();
  const [heroSlide, setHeroSlide] = useState(0);
  const [realProfile, setRealProfile] = useState<Profile | null>(null);
  const [realCredentials, setRealCredentials] = useState<Credential[]>([]);
  const [realLogs, setRealLogs] = useState<AccessLogItem[]>([]);

  useEffect(() => {
    if (!authenticated || !activeWallet || activeWallet === DEMO_WALLET) return;
    let cancelled = false;
    Promise.all([
      fetchProfile(activeWallet),
      fetchCredentialsByStudent(activeWallet),
      fetchRecentAccesses(activeWallet),
    ]).then(([p, c, logs]) => {
      if (cancelled) return;
      setRealProfile(p);
      setRealCredentials(c);
      setRealLogs(logs);
    });
    return () => {
      cancelled = true;
    };
  }, [authenticated, activeWallet]);

  if (!authenticated) {
    return <LoginScreen />;
  }

  const campusCard =
    realCredentials.find((c) => c.type === "campus_id" && c.status === "active") ??
    realCredentials[0] ??
    null;

  const studentName = isDemo
    ? MOCK_STUDENT.name
    : campusCard?.student_name ||
      realProfile?.display_name ||
      (activeWallet ? shortAddress(activeWallet, 4) : "Estudiante");

  const university = isDemo
    ? MOCK_STUDENT.university
    : campusCard?.document?.institutionName || "Solana Devnet";

  const major = isDemo
    ? MOCK_STUDENT.major
    : campusCard?.major || "Sin carnet emitido aún";

  const enrollmentId = isDemo
    ? MOCK_STUDENT.enrollmentId
    : campusCard?.enrollment_id || (activeWallet ? shortAddress(activeWallet, 6) : "—");

  const firstName = studentName.split(" ")[0];
  const initials = isDemo
    ? MOCK_STUDENT.name
        .split(" ")
        .slice(0, 2)
        .map((p) => p[0])
        .join("")
        .toUpperCase()
    : (realProfile?.display_name || campusCard?.student_name)
      ? studentName
          .split(" ")
          .slice(0, 2)
          .map((p) => p[0])
          .join("")
          .toUpperCase()
      : "UK";

  const accessItems = isDemo
    ? MOCK_STUDENT.recentAccesses
    : realLogs.map((l) => ({
        id: l.id,
        place: l.place,
        time: l.timestamp,
        category: l.category === "comercio" ? ("cafeteria" as const) : (l.category as "biblioteca" | "gimnasio"),
        status: l.verified ? ("Verificado" as const) : ("Pendiente" as const),
      }));

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-5"
    >
      {/* Header */}
      <header className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/app/perfil"
            className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-mint/45 bg-gradient-to-br from-electric to-slate text-sm font-bold text-cloud shadow-[0_0_16px_rgba(103,87,245,0.35)]"
          >
            {initials}
            <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-midnight bg-mint" />
          </Link>
          <div className="min-w-0">
            <p className="truncate text-[11px] text-cloud/55">{university}</p>
            <h1 className="truncate text-lg font-bold leading-tight text-cloud">
              ¡Hola, {firstName}!
            </h1>
          </div>
        </div>
        <BrandLogo size="sm" />
      </header>

      {/* Prompt to customize profile when real wallet has no profile yet */}
      {!isDemo && !realProfile && (
        <Link href="/app/perfil" className="block">
          <GlassCard variant="mint" className="flex items-center justify-between gap-3 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <UserPlus className="h-4 w-4 shrink-0 text-mint" />
              <div>
                <p className="text-xs font-semibold text-cloud">Personaliza tu perfil</p>
                <p className="text-[11px] text-cloud/65">
                  Guarda tu nombre real en Supabase para tu wallet
                </p>
              </div>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-mint" />
          </GlassCard>
        </Link>
      )}

      {/* Hero Card Carousel */}
      <section className="space-y-2.5">
        <div className="relative overflow-hidden rounded-[26px] border border-white/15 bg-gradient-to-br from-[#232F54] via-[#17213B] to-[#11182B] p-5 shadow-[0_16px_40px_rgba(0,0,0,0.45)]">
          <div className="holo-foil pointer-events-none absolute inset-0 opacity-40 mix-blend-screen" />

          {heroSlide === 0 ? (
            <div className="relative z-10 space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-mint/45 bg-mint/15 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-mint">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-mint" />
                  {isDemo || campusCard ? "ESTADO: ACTIVO" : "WALLET CONECTADA"}
                </span>
                <div className="flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-cloud/75">
                  <Cpu className="h-3.5 w-3.5 text-mint" />
                  UK UNIKARD
                </div>
              </div>

              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="truncate text-xs text-cloud/60">{university}</p>
                  <p className="truncate text-lg font-bold text-cloud">{studentName}</p>
                  <p className="truncate text-xs text-mint">{major}</p>
                </div>
                <div className="h-8 w-11 shrink-0 rounded-md border border-cloud/30 bg-gradient-to-br from-cloud/30 via-mint/25 to-electric/30 p-1">
                  <div className="h-full w-full rounded-[3px] border border-cloud/20" />
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-white/10 pt-3 text-xs">
                <span className="font-mono text-cloud/70">{enrollmentId}</span>
                <Link
                  href="/app/carnet"
                  className="inline-flex items-center gap-1 font-semibold text-mint hover:underline"
                >
                  Ver Carnet 3D <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="relative z-10 space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-electric/50 bg-electric/25 px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-cloud">
                  <Sparkles className="h-3 w-3 text-mint" />
                  PASE DE BECA
                </span>
                <span className="text-[11px] font-semibold text-mint">
                  {MOCK_STUDENT.scholarship.status}
                </span>
              </div>

              <div>
                <p className="text-xs text-cloud/60">{MOCK_STUDENT.scholarship.name}</p>
                <p className="text-lg font-bold text-cloud">
                  {MOCK_STUDENT.scholarship.coverage}
                </p>
                <p className="text-xs text-cloud/70">
                  {isDemo
                    ? `${MOCK_STUDENT.certificates.length} registros verificados en Solana Devnet`
                    : `${realCredentials.length} credenciales verificadas en Solana Devnet`}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-white/10 pt-3 text-xs">
                <span className="text-mint">{MOCK_STUDENT.benefits.length} comercios aliados</span>
                <Link
                  href="/app/credenciales?tab=becas"
                  className="inline-flex items-center gap-1 font-semibold text-cloud hover:text-mint"
                >
                  Ver beneficios <ChevronRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Pagination Dots */}
        <div className="flex items-center justify-center gap-2">
          {[0, 1].map((idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setHeroSlide(idx)}
              aria-label={idx === 0 ? "Ver Carnet" : "Ver Pase de Beca"}
              className={cn(
                "h-1.5 rounded-full transition-all",
                heroSlide === idx ? "w-6 bg-mint" : "w-1.5 bg-cloud/25"
              )}
            />
          ))}
        </div>
      </section>

      {/* 3 Quick Access Tiles */}
      <section className="grid grid-cols-3 gap-2.5">
        <Link
          href="/app/carnet"
          className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-electric/60 bg-electric px-2 py-4 text-center text-cloud shadow-[0_10px_25px_rgba(103,87,245,0.4)] transition-transform active:scale-95"
        >
          <CreditCard className="h-6 w-6" />
          <span className="text-xs font-semibold leading-tight">Mi Carnet</span>
        </Link>

        <Link
          href="/verificar"
          className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-white/10 bg-[#283550]/50 px-2 py-4 text-center text-cloud backdrop-blur-md transition-colors hover:border-mint/50 active:scale-95"
        >
          <ScanLine className="h-6 w-6 text-mint" />
          <span className="text-xs font-semibold leading-tight">Escanear QR</span>
        </Link>

        <Link
          href="/app/credenciales"
          className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-white/10 bg-[#283550]/50 px-2 py-4 text-center text-cloud backdrop-blur-md transition-colors hover:border-mint/50 active:scale-95"
        >
          <Award className="h-6 w-6 text-mint" />
          <span className="text-xs font-semibold leading-tight">Mis Credenciales</span>
        </Link>
      </section>

      {/* Últimos Accesos */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold tracking-wide text-cloud">Últimos Accesos</h2>
          <Link href="/verificar" className="text-xs font-medium text-mint hover:underline">
            Verificador →
          </Link>
        </div>

        <GlassCard className="divide-y divide-white/10 overflow-hidden">
          {accessItems.map((log) => {
            const Icon =
              log.category === "biblioteca"
                ? BookOpen
                : log.category === "gimnasio"
                  ? Dumbbell
                  : log.category === "cafeteria"
                    ? Coffee
                    : FlaskConical;

            const isVerified = log.status === "Verificado";

            return (
              <div key={log.id} className="flex items-center justify-between gap-3 px-4 py-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-midnight/70 text-mint">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-cloud">{log.place}</p>
                    <p className="text-[11px] text-cloud/55">{log.time}</p>
                  </div>
                </div>
                <span
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold",
                    isVerified
                      ? "border-mint/45 bg-mint/15 text-mint"
                      : "border-amber-400/45 bg-amber-500/15 text-amber-300"
                  )}
                >
                  {!isVerified && <Clock className="h-3 w-3" />}
                  {log.status}
                </span>
              </div>
            );
          })}
        </GlassCard>
      </section>
    </motion.div>
  );
}
