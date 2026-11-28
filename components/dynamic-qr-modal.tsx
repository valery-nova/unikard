"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Lock, RefreshCw, ScanLine } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { motion } from "framer-motion";
import { MOCK_STUDENT } from "@/data/mockStudent";

const QR_TTL_SECONDS = 30;
const RING_RADIUS = 16;
const RING_CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

interface DynamicQRModalProps {
  open: boolean;
  onClose: () => void;
  credentialId: string;
  studentName?: string;
}

function createNonce() {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

export function DynamicQRModal({
  open,
  onClose,
  credentialId,
  studentName = MOCK_STUDENT.name,
}: DynamicQRModalProps) {
  const [secondsLeft, setSecondsLeft] = useState(QR_TTL_SECONDS);
  const [epoch, setEpoch] = useState(0);
  const [nonce, setNonce] = useState("INIT00");

  const regenerate = useCallback(() => {
    setEpoch(Math.floor(Date.now() / 1000));
    setNonce(createNonce());
    setSecondsLeft(QR_TTL_SECONDS);
  }, []);

  useEffect(() => {
    if (!open) return;
    const id = setTimeout(regenerate, 0);
    return () => clearTimeout(id);
  }, [open, regenerate]);

  useEffect(() => {
    if (!open) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setEpoch(Math.floor(Date.now() / 1000));
          setNonce(createNonce());
          return QR_TTL_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [open]);

  const qrValue = useMemo(() => {
    const origin = typeof window !== "undefined" ? window.location.origin : "https://unikard.app";
    return `${origin}/verificar/${credentialId}?t=${epoch}&n=${nonce}`;
  }, [credentialId, epoch, nonce]);

  if (!open) return null;

  const progressRatio = secondsLeft / QR_TTL_SECONDS;
  const strokeDashoffset = RING_CIRCUMFERENCE * (1 - progressRatio);

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 16 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-50 flex flex-col justify-between bg-midnight/98 backdrop-blur-xl md:absolute"
      role="dialog"
      aria-modal="true"
      aria-label="Verificación QR UNIKARD"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 pt-5">
        <button
          type="button"
          onClick={onClose}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#283550]/50 text-cloud hover:border-mint/50"
          aria-label="Volver"
        >
          <ArrowLeft className="h-4 w-4" />
        </button>
        <h2 className="text-sm font-semibold text-cloud">Verificación QR</h2>
        <div className="w-9" />
      </div>

      {/* Central QR Section */}
      <div className="flex flex-col items-center px-6 text-center">
        <h1 className="text-2xl font-bold tracking-tight text-cloud">Código de Acceso Único</h1>
        <p className="mt-1 text-xs text-cloud/60">{studentName}</p>

        {/* Tech-cornered Neon Gradient Frame */}
        <div className="relative mt-5 rounded-3xl bg-gradient-to-br from-mint/60 via-electric/40 to-mint/60 p-[1.5px] shadow-[0_0_40px_rgba(54,217,207,0.22)]">
          <div className="relative rounded-[22px] bg-midnight p-5">
            <span className="pointer-events-none absolute -left-0.5 -top-0.5 h-5 w-5 rounded-tl-2xl border-l-2 border-t-2 border-mint" />
            <span className="pointer-events-none absolute -right-0.5 -top-0.5 h-5 w-5 rounded-tr-2xl border-r-2 border-t-2 border-electric" />
            <span className="pointer-events-none absolute -bottom-0.5 -left-0.5 h-5 w-5 rounded-bl-2xl border-b-2 border-l-2 border-electric" />
            <span className="pointer-events-none absolute -bottom-0.5 -right-0.5 h-5 w-5 rounded-br-2xl border-b-2 border-r-2 border-mint" />

            <QRCodeSVG
              value={qrValue}
              size={200}
              bgColor="#10182B"
              fgColor="#36D9CF"
              level="M"
            />
          </div>
        </div>

        {/* Real 30s Countdown with Circular SVG Progress Ring */}
        <div className="mt-5 flex items-center gap-3 rounded-full border border-white/10 bg-[#283550]/45 px-4 py-2">
          <svg className="h-9 w-9 -rotate-90" viewBox="0 0 40 40">
            <circle
              cx="20"
              cy="20"
              r={RING_RADIUS}
              fill="none"
              stroke="rgba(244,245,250,0.12)"
              strokeWidth="3"
            />
            <circle
              cx="20"
              cy="20"
              r={RING_RADIUS}
              fill="none"
              stroke="#36D9CF"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={RING_CIRCUMFERENCE}
              strokeDashoffset={strokeDashoffset}
              className="transition-[stroke-dashoffset] duration-1000 ease-linear"
            />
          </svg>
          <div className="text-left">
            <p className="text-xs font-semibold text-cloud">
              Se regenera en <span className="font-mono text-mint">{secondsLeft}s</span>
            </p>
            <p className="font-mono text-[10px] text-cloud/50">TOKEN #{nonce}</p>
          </div>
          <button
            type="button"
            onClick={regenerate}
            className="ml-1 rounded-full p-1.5 text-mint hover:bg-mint/15"
            aria-label="Regenerar token"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Bottom Sheet */}
      <div className="space-y-3 rounded-t-[28px] border-t border-white/10 bg-[#1B253E]/90 px-6 py-5 backdrop-blur-xl">
        <p className="text-center text-xs leading-relaxed text-cloud/75">
          Muestra este código en los puntos de acceso del campus o comercios aliados
        </p>

        <button
          type="button"
          onClick={onClose}
          className="w-full rounded-xl bg-electric py-3 text-sm font-semibold text-cloud shadow-[0_6px_22px_rgba(103,87,245,0.4)] transition-colors hover:bg-electric/90"
        >
          Cerrar
        </button>

        <div className="flex items-center justify-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-mint/35 bg-mint/10 px-3 py-1 text-[11px] font-medium text-mint">
            <Lock className="h-3 w-3" />
            Seguridad encriptada
          </span>
          <Link
            href={`/verificar/${credentialId}?t=${epoch}&n=${nonce}`}
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-full border border-electric/40 bg-electric/15 px-3 py-1 text-[11px] font-medium text-cloud hover:bg-electric/30"
          >
            <ScanLine className="h-3 w-3 text-mint" />
            Probar verificación
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
