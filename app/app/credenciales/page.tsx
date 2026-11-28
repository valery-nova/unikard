"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  Award,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  FileUp,
  GraduationCap,
  ShieldCheck,
  Stamp,
  Tag,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { GlassCard } from "@/components/glass-card";
import { StatusBadge, type VerifyState } from "@/components/status-badge";
import { LoginScreen } from "@/components/screens/login-screen";
import { useUnikardSession } from "@/lib/demo-context";
import { MOCK_STUDENT } from "@/data/mockStudent";
import { fetchCredentialsByStudent } from "@/lib/data";
import { fetchOnchainStateBatch } from "@/lib/verify-client";
import { DEMO_WALLET } from "@/lib/demo-data";
import type { Credential } from "@/lib/types";
import { cn } from "@/lib/utils";

type TabKey = "certificados" | "becas" | "historial";

function CredencialesContent() {
  const searchParams = useSearchParams();
  const initial = searchParams.get("tab");
  const [tab, setTab] = useState<TabKey>(
    initial === "becas" ? "becas" : initial === "historial" ? "historial" : "certificados"
  );
  const [selectedCertId, setSelectedCertId] = useState<string | null>(null);
  const [proofName, setProofName] = useState<string | null>(
    MOCK_STUDENT.scholarship.proofFileName
  );

  const { authenticated, activeWallet, isDemo } = useUnikardSession();
  const [realCreds, setRealCreds] = useState<Credential[]>([]);
  const [realStates, setRealStates] = useState<Record<string, VerifyState>>({});
  const [loadedFor, setLoadedFor] = useState<string | null>(null);

  useEffect(() => {
    if (!authenticated || !activeWallet || activeWallet === DEMO_WALLET) return;
    let cancelled = false;
    (async () => {
      const creds = await fetchCredentialsByStudent(activeWallet);
      if (cancelled) return;
      setRealCreds(creds);
      const batch = await fetchOnchainStateBatch(creds);
      if (!cancelled) {
        setRealStates(batch);
        setLoadedFor(activeWallet);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authenticated, activeWallet]);

  if (!authenticated) {
    return <LoginScreen />;
  }

  const loadingReal = !isDemo && Boolean(activeWallet) && loadedFor !== activeWallet;
  const progressPct = Math.round(
    (MOCK_STUDENT.progress.completedCredits / MOCK_STUDENT.progress.totalCredits) * 100
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-5"
    >
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-mint">
          Registros Verificados
        </p>
        <h1 className="text-xl font-bold text-cloud">Mis Credenciales</h1>
      </header>

      {/* 3 Navigable Tabs */}
      <div className="grid grid-cols-3 gap-1.5 rounded-2xl border border-white/10 bg-[#283550]/45 p-1">
        {[
          { key: "certificados" as const, label: "Certificados", icon: Award },
          { key: "becas" as const, label: "Becas", icon: Tag },
          { key: "historial" as const, label: "Historial", icon: BookOpen },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={cn(
              "flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition-all",
              tab === key
                ? "bg-electric text-cloud shadow-[0_4px_14px_rgba(103,87,245,0.4)]"
                : "text-cloud/60 hover:text-cloud"
            )}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* TAB 1: Certificados (On-Chain) */}
      {tab === "certificados" && (
        <motion.div
          key="certificados"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-3"
        >
          {isDemo ? (
            MOCK_STUDENT.certificates.map((cert) => {
              const expanded = selectedCertId === cert.id;
              return (
                <GlassCard key={cert.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-cloud">{cert.title}</p>
                      <p className="text-xs text-cloud/55">
                        {cert.issuer} · {cert.issuedAt}
                      </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-mint/45 bg-mint/15 px-2.5 py-0.5 text-[10px] font-semibold text-mint">
                      <ShieldCheck className="h-3 w-3" />
                      {cert.status}
                    </span>
                  </div>

                  {expanded && (
                    <div className="space-y-1.5 rounded-xl border border-white/10 bg-midnight/70 p-3 text-[11px]">
                      <div className="flex justify-between">
                        <span className="text-cloud/50">Tx Hash</span>
                        <span className="font-mono text-mint">{cert.txHash}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-cloud/50">PDA</span>
                        <span className="font-mono text-cloud/85">
                          {cert.pda.slice(0, 8)}…{cert.pda.slice(-6)}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={() => setSelectedCertId(expanded ? null : cert.id)}
                      className="text-xs font-semibold text-electric hover:underline"
                    >
                      {expanded ? "Ocultar hash" : "Ver detalle / hash"}
                    </button>
                    <a
                      href={`https://explorer.solana.com/tx/${MOCK_STUDENT.solana.txSignature}?cluster=devnet`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-mint hover:underline"
                    >
                      Solana Explorer <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </GlassCard>
              );
            })
          ) : loadingReal ? (
            <Skeleton className="h-28 w-full rounded-2xl bg-slate/40" />
          ) : realCreds.length === 0 ? (
            <GlassCard className="space-y-3 p-5 text-center">
              <p className="text-xs text-cloud/65">
                Todavía no tenés credenciales emitidas para esta wallet en Supabase / Solana Devnet.
              </p>
              <Link
                href="/app/emitir"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-electric px-4 py-2 text-xs font-semibold text-cloud"
              >
                <Stamp className="h-3.5 w-3.5 text-mint" /> Emitir credencial
              </Link>
            </GlassCard>
          ) : (
            realCreds.map((c) => {
              const expanded = selectedCertId === c.credential_id;
              return (
                <GlassCard key={c.id} className="space-y-3 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold text-cloud">{c.title}</p>
                      <p className="text-xs text-cloud/55">
                        {c.document?.institutionName ?? "Emisor"} ·{" "}
                        {new Date(c.issued_at).toLocaleDateString("es")}
                      </p>
                    </div>
                    <StatusBadge state={realStates[c.credential_id] ?? "loading"} />
                  </div>

                  {expanded && (
                    <div className="space-y-1.5 rounded-xl border border-white/10 bg-midnight/70 p-3 text-[11px]">
                      <div className="flex justify-between">
                        <span className="text-cloud/50">SHA-256</span>
                        <span className="font-mono text-mint">
                          {c.content_hash.slice(0, 10)}…{c.content_hash.slice(-8)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-cloud/50">PDA</span>
                        <span className="font-mono text-cloud/85">
                          {c.pda.slice(0, 8)}…{c.pda.slice(-6)}
                        </span>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={() => setSelectedCertId(expanded ? null : c.credential_id)}
                      className="text-xs font-semibold text-electric hover:underline"
                    >
                      {expanded ? "Ocultar hash" : "Ver detalle / hash"}
                    </button>
                    <a
                      href={`https://explorer.solana.com/tx/${c.tx_signature}?cluster=devnet`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-mint hover:underline"
                    >
                      Solana Explorer <ExternalLink className="h-3 w-3" />
                    </a>
                  </div>
                </GlassCard>
              );
            })
          )}
        </motion.div>
      )}

      {/* TAB 2: Becas y Beneficios */}
      {tab === "becas" && (
        <motion.div
          key="becas"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <GlassCard variant="mint" className="space-y-3 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-mint">
                Estado de Beca
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-mint/20 px-2.5 py-0.5 text-[11px] font-semibold text-mint">
                <CheckCircle2 className="h-3 w-3" /> {MOCK_STUDENT.scholarship.status}
              </span>
            </div>
            <div>
              <h2 className="text-base font-bold text-cloud">{MOCK_STUDENT.scholarship.name}</h2>
              <p className="text-xs text-cloud/75">{MOCK_STUDENT.scholarship.coverage}</p>
            </div>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-dashed border-mint/40 bg-midnight/60 px-3 py-2.5 text-xs text-cloud/80 hover:border-mint">
              <span className="flex items-center gap-2 truncate">
                <FileUp className="h-4 w-4 shrink-0 text-mint" />
                {proofName ?? "Subir constancia de beca"}
              </span>
              <span className="text-[10px] font-bold text-mint">Actualizar</span>
              <input
                type="file"
                accept=".pdf,.png,.jpg,.jpeg"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setProofName(file.name);
                }}
              />
            </label>
          </GlassCard>

          <div className="space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-wider text-cloud/55">
              Descuentos en Comercios Aliados
            </p>
            {MOCK_STUDENT.benefits.map((b) => (
              <GlassCard key={b.id} className="flex items-center justify-between gap-3 p-3.5">
                <div className="min-w-0">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-mint">
                    {b.category}
                  </span>
                  <p className="truncate text-sm font-semibold text-cloud">{b.merchant}</p>
                  <p className="truncate text-xs text-cloud/60">{b.description}</p>
                </div>
                <span className="shrink-0 rounded-xl border border-electric/45 bg-electric/20 px-2.5 py-1 text-xs font-bold text-cloud">
                  {b.discount}
                </span>
              </GlassCard>
            ))}
          </div>
        </motion.div>
      )}

      {/* TAB 3: Historial Académico */}
      {tab === "historial" && (
        <motion.div
          key="historial"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-3"
        >
          <GlassCard variant="electric" className="space-y-3 p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-mint" />
                <span className="text-xs font-semibold text-cloud">{MOCK_STUDENT.semester}</span>
              </div>
              <span className="font-mono text-sm font-bold text-mint">
                Prom. {MOCK_STUDENT.progress.gpa}
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-[11px] text-cloud/70">
                <span>Progreso de la carrera</span>
                <span className="font-mono font-semibold text-cloud">
                  {MOCK_STUDENT.progress.completedCredits} / {MOCK_STUDENT.progress.totalCredits} cr ({progressPct}%)
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-midnight/70">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-electric to-mint"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          </GlassCard>

          {MOCK_STUDENT.courses.map((course) => (
            <GlassCard key={course.code} className="flex items-center justify-between gap-3 p-3.5">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] text-mint">{course.code}</span>
                  <span className="text-[11px] text-cloud/45">· {course.semester}</span>
                </div>
                <p className="truncate text-sm font-semibold text-cloud">{course.name}</p>
                <p className="text-[11px] text-cloud/55">{course.credits} créditos</p>
              </div>
              <div className="text-right">
                <p className="font-mono text-base font-bold text-cloud">{course.grade}</p>
                <span
                  className={cn(
                    "inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold",
                    course.status === "Aprobada"
                      ? "bg-mint/15 text-mint"
                      : "bg-electric/25 text-cloud"
                  )}
                >
                  {course.status}
                </span>
              </div>
            </GlassCard>
          ))}
        </motion.div>
      )}
    </motion.div>
  );
}

export default function CredencialesPage() {
  return (
    <Suspense fallback={<Skeleton className="h-64 w-full rounded-2xl bg-slate/40" />}>
      <CredencialesContent />
    </Suspense>
  );
}
