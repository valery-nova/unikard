"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2, FileUp, Mail, ShieldCheck, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { GlassCard } from "@/components/glass-card";
import { useUnikardSession } from "@/lib/demo-context";

export default function VerificacionSheerPage() {
  const {
    sheerVerified,
    institutionalEmail,
    scholarshipProofName,
    setSheerVerification,
    enableDemo,
  } = useUnikardSession();

  const [step, setStep] = useState<"email" | "otp" | "done">(sheerVerified ? "done" : "email");
  const [email, setEmail] = useState(institutionalEmail ?? "sofia.martinez@universidad.edu");
  const [otp, setOtp] = useState("");
  const [demoHint, setDemoHint] = useState<string | null>(null);
  const [proofFile, setProofFile] = useState<string | null>(scholarshipProofName);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function requestOtp(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "request_otp", email: email.trim() }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "No pudimos validar tu correo.");
      setDemoHint(data.demoOtp ?? "482910");
      setStep("otp");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error enviando código");
    } finally {
      setBusy(false);
    }
  }

  async function verifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify_otp",
          email: email.trim(),
          code: otp.trim(),
          scholarshipFileName: proofFile,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Código inválido");
      setSheerVerification(email.trim(), proofFile);
      enableDemo();
      setStep("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error verificando código");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <header>
        <p className="text-xs uppercase tracking-[0.15em] text-mint">Onboarding SheerID</p>
        <h1 className="text-xl font-bold text-cloud">Verificación Institucional</h1>
        <p className="mt-1 text-xs text-cloud/60">
          Valida tu correo universitario (`allowed_domains`) y adjunta tu constancia de beca.
        </p>
      </header>

      {error && (
        <div className="rounded-xl border border-red-500/40 bg-red-500/15 p-3 text-xs text-red-300">
          {error}
        </div>
      )}

      {step === "email" && (
        <GlassCard variant="electric" className="p-5">
          <form onSubmit={requestOtp} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="edu-email" className="text-xs text-cloud/80">
                Correo institucional universitario
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-2.5 h-4 w-4 text-mint" />
                <Input
                  id="edu-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tu.nombre@universidad.edu"
                  className="border-cloud/15 bg-midnight/75 pl-9 text-sm text-cloud"
                />
              </div>
              <p className="text-[11px] text-cloud/50">
                Dominios aceptados: `.edu`, `.edu.mx`, `.edu.ar`, `@universidad.edu`
              </p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="scholarship-file" className="text-xs text-cloud/80">
                Constancia de beca (opcional · PDF o imagen)
              </Label>
              <label
                htmlFor="scholarship-file"
                className="flex cursor-pointer items-center justify-between rounded-xl border border-dashed border-cloud/20 bg-midnight/50 px-3.5 py-3 text-xs text-cloud/70 transition-colors hover:border-mint/50"
              >
                <span className="flex items-center gap-2 truncate">
                  <FileUp className="h-4 w-4 shrink-0 text-mint" />
                  {proofFile ?? "Subir constancia de beca"}
                </span>
                <span className="text-[10px] font-semibold text-mint">Elegir</span>
              </label>
              <input
                id="scholarship-file"
                type="file"
                accept=".pdf,.png,.jpg,.jpeg"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) setProofFile(file.name);
                }}
              />
            </div>

            <Button type="submit" disabled={busy} className="w-full bg-electric hover:bg-electric/90">
              {busy ? "Validando dominio…" : "Enviar código OTP"}
            </Button>
          </form>
        </GlassCard>
      )}

      {step === "otp" && (
        <GlassCard variant="mint" className="p-5">
          <form onSubmit={verifyOtp} className="space-y-4">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-mint">Código enviado a {email}</p>
              {demoHint && (
                <p className="rounded-lg bg-midnight/60 px-3 py-1.5 font-mono text-xs text-cloud/80">
                  Código demo: <span className="font-bold text-mint">{demoHint}</span>
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="otp-code" className="text-xs text-cloud/80">
                Código de 6 dígitos
              </Label>
              <Input
                id="otp-code"
                inputMode="numeric"
                maxLength={6}
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="482910"
                className="border-cloud/15 bg-midnight/75 text-center font-mono text-lg tracking-[0.35em] text-cloud"
              />
            </div>

            <div className="flex gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setStep("email")}
                className="text-xs"
              >
                Cambiar correo
              </Button>
              <Button type="submit" disabled={busy} className="flex-1 bg-mint text-midnight hover:bg-mint/90">
                {busy ? "Verificando…" : "Confirmar verificación"}
              </Button>
            </div>
          </form>
        </GlassCard>
      )}

      {step === "done" && (
        <GlassCard variant="mint" className="space-y-4 p-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-mint/50 bg-mint/20 text-mint">
            <CheckCircle2 className="h-7 w-7" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-cloud">Identidad Estudiantil Verificada</h2>
            <p className="mt-1 text-xs text-cloud/70">
              Correo verificado: <span className="font-mono text-mint">{email}</span>
            </p>
            {proofFile && (
              <p className="mt-1 text-xs text-cloud/60">
                Constancia adjunta: <span className="font-mono text-cloud">{proofFile}</span>
              </p>
            )}
          </div>

          <div className="flex flex-col gap-2 pt-2">
            <Link
              href="/app/carnet"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-electric py-3 text-sm font-semibold text-cloud hover:bg-electric/90"
            >
              <ShieldCheck className="h-4 w-4 text-mint" />
              Ir a Mi Carnet Digital
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={() => setStep("email")}
              className="text-xs text-cloud/55 hover:text-cloud"
            >
              Volver a verificar otro correo
            </button>
          </div>
        </GlassCard>
      )}
    </div>
  );
}
