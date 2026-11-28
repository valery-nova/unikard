"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  Camera,
  CameraOff,
  ExternalLink,
  Search,
  ShieldX,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { BrandLogo } from "@/components/brand-logo";
import { GlassCard } from "@/components/glass-card";
import { StatusBadge, type VerifyState } from "@/components/status-badge";
import { fetchCredentialById } from "@/lib/data";
import { fetchOnchainState } from "@/lib/verify-client";
import { DEMO_CREDENTIAL_ID, DEMO_CREDENTIALS } from "@/lib/demo-data";
import type { Credential } from "@/lib/types";

interface ScanResult {
  credential: Credential | null;
  state: VerifyState;
  qrExpired: boolean;
  nonce?: string;
}

function parseQrInput(raw: string): { id: string; t?: number; n?: string } {
  const trimmed = raw.trim();
  try {
    const url = new URL(trimmed);
    const parts = url.pathname.split("/").filter(Boolean);
    const id = parts[parts.length - 1] ?? trimmed;
    const tParam = url.searchParams.get("t");
    const nParam = url.searchParams.get("n") ?? undefined;
    return {
      id,
      t: tParam ? Number(tParam) : undefined,
      n: nParam,
    };
  } catch {
    return { id: trimmed };
  }
}

export default function VerificadorScannerPage() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [manualInput, setManualInput] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);

  async function verifyPayload(raw: string) {
    const parsed = parseQrInput(raw);
    if (!parsed.id) return;
    setVerifying(true);
    try {
      const nowEpoch = Math.floor(Date.now() / 1000);
      const qrExpired = Boolean(parsed.t && nowEpoch - parsed.t > 45);
      const cred = await fetchCredentialById(parsed.id);

      if (!cred) {
        setResult({ credential: null, state: "notfound", qrExpired, nonce: parsed.n });
        return;
      }

      if (qrExpired) {
        setResult({ credential: cred, state: "expired", qrExpired: true, nonce: parsed.n });
        return;
      }

      const isDemoCred = DEMO_CREDENTIALS.some((d) => d.credential_id === cred.credential_id);
      const state: VerifyState = isDemoCred ? "valid" : await fetchOnchainState(cred);
      setResult({ credential: cred, state, qrExpired: false, nonce: parsed.n });
    } finally {
      setVerifying(false);
    }
  }

  function stopCamera() {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }

  async function startCamera() {
    setCameraError(null);
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError("Tu navegador no soporta acceso a cámara.");
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
    } catch {
      setCameraError("No se pudo abrir la cámara. Verifica los permisos o usa el ingreso manual.");
    }
  }

  useEffect(() => {
    if (!cameraActive) return;
    let rafId = 0;
    let active = true;

    const Detector = (window as unknown as {
      BarcodeDetector?: new (opts: { formats: string[] }) => {
        detect: (source: HTMLVideoElement) => Promise<{ rawValue: string }[]>;
      };
    }).BarcodeDetector;

    const detector = Detector ? new Detector({ formats: ["qr_code"] }) : null;

    const tick = async () => {
      if (!active || !videoRef.current || !detector) return;
      try {
        const codes = await detector.detect(videoRef.current);
        if (codes.length > 0 && codes[0].rawValue) {
          stopCamera();
          await verifyPayload(codes[0].rawValue);
          return;
        }
      } catch {
        // ignore frame errors
      }
      rafId = requestAnimationFrame(tick);
    };

    if (detector) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      active = false;
      cancelAnimationFrame(rafId);
    };
  }, [cameraActive]);

  useEffect(() => {
    return () => stopCamera();
  }, []);

  const isVerified = result?.state === "valid" && !result.qrExpired;

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 pb-10 pt-5">
      <header className="mb-5 flex items-center justify-between">
        <Link
          href="/app"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-cloud/70 hover:text-mint"
        >
          <ArrowLeft className="h-4 w-4" /> Volver
        </Link>
        <BrandLogo size="sm" />
      </header>

      <div className="mb-4">
        <p className="text-xs uppercase tracking-[0.15em] text-mint">Comercio & Campus</p>
        <h1 className="text-xl font-bold text-cloud">Vista Verificador</h1>
        <p className="text-xs text-cloud/60">
          Escanea el QR dinámico del estudiante para validar su credencial en Solana Devnet.
        </p>
      </div>

      {/* Camera Scanner Box */}
      <GlassCard variant="mint" className="relative mb-4 overflow-hidden p-4">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-mint/40 bg-midnight/90">
          <video
            ref={videoRef}
            playsInline
            muted
            className={`h-full w-full object-cover ${cameraActive ? "block" : "hidden"}`}
          />

          {!cameraActive && (
            <div className="flex h-full flex-col items-center justify-center gap-3 p-4 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-mint/40 bg-mint/15 text-mint">
                <Camera className="h-6 w-6" />
              </div>
              <p className="text-xs text-cloud/70">
                {cameraError ?? "Activa la cámara para escanear un código QR dinámico UNIKARD."}
              </p>
              <Button
                size="sm"
                onClick={startCamera}
                className="bg-mint text-midnight hover:bg-mint/90"
              >
                <Camera className="mr-1.5 h-4 w-4" /> Activar cámara
              </Button>
            </div>
          )}

          {cameraActive && (
            <>
              <div className="pointer-events-none absolute inset-6 rounded-2xl border-2 border-mint/60">
                <div className="scan-beam h-0.5 w-full bg-mint shadow-[0_0_12px_#36D9CF]" />
              </div>
              <button
                type="button"
                onClick={stopCamera}
                className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-midnight/80 px-3 py-1 text-xs text-cloud"
              >
                <CameraOff className="h-3.5 w-3.5" /> Detener
              </button>
            </>
          )}
        </div>

        {/* Manual / Demo quick actions */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            verifyPayload(manualInput);
          }}
          className="mt-3 flex gap-2"
        >
          <Input
            value={manualInput}
            onChange={(e) => setManualInput(e.target.value)}
            placeholder="Pega URL del QR o ID de credencial"
            className="border-cloud/15 bg-midnight/75 text-xs text-cloud"
          />
          <Button
            type="submit"
            size="icon"
            disabled={verifying}
            className="shrink-0 bg-electric hover:bg-electric/90"
            aria-label="Verificar manualmente"
          >
            <Search className="h-4 w-4" />
          </Button>
        </form>

        <div className="mt-2.5 flex gap-2">
          <button
            type="button"
            onClick={() =>
              verifyPayload(
                `${window.location.origin}/verificar/${DEMO_CREDENTIAL_ID}?t=${Math.floor(
                  Date.now() / 1000
                )}&n=DEMO99`
              )
            }
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-mint/35 bg-mint/10 py-2 text-[11px] font-semibold text-mint hover:bg-mint/20"
          >
            <Sparkles className="h-3.5 w-3.5" /> Simular QR válido
          </button>
          <button
            type="button"
            onClick={() =>
              verifyPayload(
                `${window.location.origin}/verificar/${DEMO_CREDENTIAL_ID}?t=${
                  Math.floor(Date.now() / 1000) - 120
                }&n=OLD00`
              )
            }
            className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-red-400/30 bg-red-500/10 py-2 text-[11px] font-semibold text-red-300 hover:bg-red-500/20"
          >
            Simular QR expirado
          </button>
        </div>
      </GlassCard>

      {/* Instant Verification Result */}
      {result && (
        <GlassCard
          variant={isVerified ? "mint" : "default"}
          className={`space-y-3 p-5 ${!isVerified ? "border-red-500/45" : ""}`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              {isVerified ? (
                <BadgeCheck className="h-8 w-8 text-mint" />
              ) : (
                <ShieldX className="h-8 w-8 text-red-400" />
              )}
              <div>
                <h2 className="text-base font-bold text-cloud">
                  {isVerified ? "Verificado en Solana" : "Inactivo / No válido"}
                </h2>
                <p className="text-xs text-cloud/60">
                  {result.qrExpired
                    ? "El código QR dinámico expiró. Pide uno nuevo."
                    : isVerified
                      ? "Credencial auténtica y vigente en Solana Devnet."
                      : "La credencial está revocada, vencida o no existe."}
                </p>
              </div>
            </div>
            <StatusBadge
              state={result.state}
              labelOverride={isVerified ? "Verificado en Solana" : "Inactivo"}
            />
          </div>

          {result.credential && (
            <div className="space-y-1.5 rounded-xl bg-midnight/60 p-3 text-xs">
              <div className="flex justify-between">
                <span className="text-cloud/55">Estudiante</span>
                <span className="font-semibold text-cloud">{result.credential.student_name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-cloud/55">Credencial</span>
                <span className="text-cloud">{result.credential.title}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-cloud/55">Matrícula</span>
                <span className="font-mono text-mint">{result.credential.enrollment_id}</span>
              </div>
              {result.credential.tx_signature && (
                <a
                  href={`https://explorer.solana.com/tx/${result.credential.tx_signature}?cluster=devnet`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 pt-1 text-mint hover:underline"
                >
                  Ver en Solana Explorer <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          )}
        </GlassCard>
      )}
    </main>
  );
}
