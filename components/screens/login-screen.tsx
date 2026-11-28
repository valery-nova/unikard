"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Eye, EyeOff, ScanFace, Wallet } from "lucide-react";
import { motion } from "framer-motion";
import { useWalletModal } from "@solana/wallet-adapter-react-ui";
import { BrandLogo } from "@/components/brand-logo";
import { useUnikardSession } from "@/lib/demo-context";
import { isValidInstitutionalEmail, MOCK_STUDENT } from "@/data/mockStudent";

export function LoginScreen() {
  const { loginWithDemo } = useUnikardSession();
  const { setVisible } = useWalletModal();
  const [email, setEmail] = useState(MOCK_STUDENT.email);
  const [password, setPassword] = useState("unikard2026demo");
  const [showPassword, setShowPassword] = useState(false);
  const [biometricBusy, setBiometricBusy] = useState(false);

  const emailValid = isValidInstitutionalEmail(email);

  function handleSsoSubmit(e: React.FormEvent) {
    e.preventDefault();
    loginWithDemo(email.trim() || MOCK_STUDENT.email);
  }

  function handleFaceId() {
    setBiometricBusy(true);
    setTimeout(() => {
      setBiometricBusy(false);
      loginWithDemo(email.trim() || MOCK_STUDENT.email);
    }, 400);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="flex min-h-[650px] flex-col justify-between py-2"
    >
      {/* Centered Official Logo */}
      <div className="flex flex-col items-center pt-4">
        <div className="relative">
          <div className="pointer-events-none absolute -inset-7 rounded-full bg-gradient-to-r from-electric/30 to-mint/20 blur-2xl" />
          <BrandLogo size="lg" showTagline centered className="relative" />
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSsoSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label
            htmlFor="sso-email"
            className="block text-[11px] font-bold uppercase tracking-[0.12em] text-cloud/65"
          >
            Correo Institucional
          </label>
          <div className="relative flex items-center">
            <input
              id="sso-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="valeria.mendoza@uni.edu"
              className="h-12 w-full rounded-2xl border border-white/10 bg-[#283550]/55 pl-4 pr-11 text-sm text-cloud placeholder:text-cloud/35 backdrop-blur-md focus:border-mint/60 focus:outline-none"
            />
            {emailValid && (
              <BadgeCheck
                className="absolute right-3.5 h-5 w-5 text-mint"
                aria-label="Dominio universitario verificado"
              />
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="sso-pass"
            className="block text-[11px] font-bold uppercase tracking-[0.12em] text-cloud/65"
          >
            Clave de Identidad
          </label>
          <div className="relative flex items-center">
            <input
              id="sso-pass"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="h-12 w-full rounded-2xl border border-white/10 bg-[#283550]/55 pl-4 pr-11 text-sm tracking-widest text-cloud backdrop-blur-md focus:border-electric/60 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3.5 text-cloud/45 hover:text-cloud"
              aria-label={showPassword ? "Ocultar clave" : "Mostrar clave"}
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-electric text-sm font-semibold text-cloud shadow-[0_8px_28px_rgba(103,87,245,0.5)] transition-all hover:bg-electric/90 active:scale-[0.99]"
        >
          Ingresar con SSO Universitario
          <ArrowRight className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-3 py-1 text-[11px] text-cloud/45">
          <span className="h-px flex-1 bg-white/10" />
          o verificación rápida
          <span className="h-px flex-1 bg-white/10" />
        </div>

        {/* Biometric + Real Solana Wallet options */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleFaceId}
            disabled={biometricBusy}
            className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-mint/25 bg-[#151F38]/90 px-3 py-4 text-center transition-all hover:border-mint/55 hover:bg-[#192642]"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-mint/35 bg-mint/15 text-mint">
              <ScanFace className="h-5 w-5" />
            </div>
            <p className="text-[11px] font-semibold leading-tight text-mint">
              {biometricBusy ? "Verificando…" : "FaceID / Huella"}
            </p>
          </button>

          <button
            type="button"
            onClick={() => setVisible(true)}
            className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-electric/35 bg-[#151F38]/90 px-3 py-4 text-center transition-all hover:border-electric/70 hover:bg-[#1B2547]"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-electric/45 bg-electric/20 text-cloud">
              <Wallet className="h-5 w-5 text-electric" />
            </div>
            <p className="text-[11px] font-semibold leading-tight text-cloud">
              Conectar Wallet Solana
            </p>
          </button>
        </div>
      </form>

      <div className="pt-4 text-center">
        <Link
          href="/app/verificacion"
          onClick={() => loginWithDemo(email.trim() || MOCK_STUDENT.email)}
          className="text-xs font-medium text-cloud/60"
        >
          ¿Primer ingreso?{" "}
          <span className="text-mint underline underline-offset-4 hover:text-mint/80">
            Activar mi carnet digital
          </span>
        </Link>
      </div>
    </motion.div>
  );
}
