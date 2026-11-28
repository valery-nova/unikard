"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { RotateCw, ExternalLink, ShieldCheck, Award, Cpu } from "lucide-react";
import { cn } from "@/lib/utils";
import type { VerifyState } from "@/components/status-badge";

export interface StudentCardData {
  credentialId: string;
  studentName: string;
  avatarUrl?: string | null;
  university: string;
  major: string;
  enrollmentId: string;
  validity: string;
  scholarshipStatus: string;
  contentHash: string;
  pda: string;
  txSignature: string;
  verifyState: VerifyState;
}

interface HolographicStudentCardProps {
  data: StudentCardData;
  className?: string;
}

export function HolographicStudentCard({ data, className }: HolographicStudentCardProps) {
  const [flipped, setFlipped] = useState(false);

  const isActive = data.verifyState === "valid" || data.verifyState === "loading";
  const statusLabel =
    data.verifyState === "revoked"
      ? "ESTADO: REVOCADO"
      : data.verifyState === "expired"
        ? "ESTADO: VENCIDO"
        : "ESTADO: ACTIVO";

  const explorerUrl = data.txSignature
    ? `https://explorer.solana.com/tx/${data.txSignature}?cluster=devnet`
    : null;

  return (
    <div className={cn("space-y-3", className)}>
      <div className="perspective-1000 relative mx-auto w-full">
        <motion.div
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={{ duration: 0.65, type: "spring", stiffness: 210, damping: 24 }}
          className="preserve-3d relative min-h-[430px] w-full"
        >
          {/* ANVERSO */}
          <div className="backface-hidden absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[26px] border border-white/20 bg-gradient-to-br from-electric/35 via-[#17213B] to-mint/25 p-5 shadow-[0_20px_50px_rgba(0,0,0,0.55)]">
            <div className="holo-foil pointer-events-none absolute inset-0 opacity-55 mix-blend-screen" />

            {/* Top Row: Chip + UNIKARD top right */}
            <div className="relative z-10 flex items-center justify-between">
              <div className="flex items-center gap-1.5 rounded-full border border-white/15 bg-midnight/65 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-cloud/85">
                <Cpu className="h-3 w-3 text-mint" />
                SOLANA DEVNET
              </div>
              <span className="text-sm font-black tracking-[0.16em] text-cloud">
                UNI<span className="text-mint">KARD</span>
              </span>
            </div>

            {/* Rounded-square student photo & details */}
            <div className="relative z-10 flex flex-col items-center py-2 text-center">
              <div className="relative mb-3">
                <div className="absolute -inset-1 rounded-2xl bg-gradient-to-tr from-electric via-mint to-electric opacity-80 blur-[3px]" />
                {data.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={data.avatarUrl}
                    alt={data.studentName}
                    className="relative h-24 w-24 rounded-2xl border-2 border-midnight object-cover"
                  />
                ) : (
                  <div className="relative flex h-24 w-24 items-center justify-center rounded-2xl border-2 border-midnight bg-gradient-to-br from-electric to-[#1E2B4A] text-3xl font-bold text-cloud">
                    {data.studentName
                      .split(" ")
                      .slice(0, 2)
                      .map((p) => p[0])
                      .join("")
                      .toUpperCase()}
                  </div>
                )}
              </div>

              <h2 className="text-xl font-bold tracking-tight text-cloud">{data.studentName}</h2>
              <p className="mt-0.5 text-sm font-medium text-mint">{data.major}</p>
              <p className="mt-0.5 text-xs text-cloud/70">{data.university}</p>

              <div
                className={cn(
                  "mt-4 inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-[11px] font-bold tracking-[0.12em]",
                  isActive
                    ? "mint-glow border-mint/60 bg-mint/15 text-mint"
                    : "border-red-400/50 bg-red-500/15 text-red-300"
                )}
              >
                <span
                  className={cn(
                    "h-2 w-2 rounded-full",
                    isActive ? "animate-pulse bg-mint" : "bg-red-400"
                  )}
                />
                {statusLabel}
              </div>
            </div>

            <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-cloud/50">Matrícula</p>
                <p className="font-mono font-semibold text-cloud">{data.enrollmentId}</p>
              </div>
              <div className="h-7 w-10 rounded-md border border-white/25 bg-gradient-to-br from-cloud/30 via-mint/20 to-electric/30 p-1">
                <div className="h-full w-full rounded-[3px] border border-white/20" />
              </div>
            </div>
          </div>

          {/* REVERSO */}
          <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[26px] border border-electric/40 bg-gradient-to-br from-[#16203B] via-[#10182B] to-[#1A2442] p-5 shadow-[0_20px_50px_rgba(0,0,0,0.55)]">
            <div className="relative z-10 flex items-center justify-between border-b border-white/10 pb-3">
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-mint">
                Reverso · Prueba Solana
              </span>
              <ShieldCheck className="h-4 w-4 text-mint" />
            </div>

            <div className="relative z-10 my-auto space-y-2.5 py-2 text-xs">
              <BackRow label="Matrícula" value={data.enrollmentId} mono />
              <BackRow label="Vigencia semestral" value={data.validity} />
              <div className="rounded-xl border border-mint/25 bg-mint/10 p-2.5">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-mint">
                  <Award className="h-3.5 w-3.5" />
                  Beca Activa
                </div>
                <p className="mt-0.5 text-xs text-cloud/90">{data.scholarshipStatus}</p>
              </div>
              <BackRow
                label="Hash Solana Devnet"
                value={`${data.contentHash.slice(0, 10)}…${data.contentHash.slice(-8)}`}
                mono
              />
              <BackRow
                label="PDA"
                value={`${data.pda.slice(0, 8)}…${data.pda.slice(-6)}`}
                mono
              />
            </div>

            <div className="relative z-10 border-t border-white/10 pt-3">
              {explorerUrl && (
                <a
                  href={explorerUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-mint/40 bg-mint/15 py-2.5 text-xs font-semibold text-mint transition-colors hover:bg-mint/25"
                >
                  Verificar en Solana Explorer
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Carousel dots */}
      <div className="flex items-center justify-center gap-2">
        <span className={cn("h-1.5 rounded-full transition-all", !flipped ? "w-6 bg-mint" : "w-1.5 bg-cloud/25")} />
        <span className={cn("h-1.5 rounded-full transition-all", flipped ? "w-6 bg-mint" : "w-1.5 bg-cloud/25")} />
      </div>

      {/* Flip outline button */}
      <button
        type="button"
        onClick={() => setFlipped((f) => !f)}
        className="flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-[#283550]/45 px-4 py-3 text-xs font-semibold text-cloud backdrop-blur-md transition-colors hover:border-mint/50"
      >
        <RotateCw
          className={cn(
            "h-3.5 w-3.5 text-mint transition-transform duration-300",
            flipped && "rotate-180"
          )}
        />
        {flipped ? "Mostrar Anverso" : "Mostrar Reverso / Más datos"}
      </button>
    </div>
  );
}

function BackRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg bg-[#283550]/40 px-3 py-2">
      <span className="text-cloud/55">{label}</span>
      <span className={cn("text-right text-cloud/95", mono && "font-mono text-[11px]")}>
        {value}
      </span>
    </div>
  );
}
