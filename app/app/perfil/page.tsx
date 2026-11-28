"use client";

import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Bell,
  CheckCircle2,
  Fingerprint,
  LogOut,
  Moon,
  Smartphone,
  Wallet,
} from "lucide-react";
import { GlassCard } from "@/components/glass-card";
import { LoginScreen } from "@/components/screens/login-screen";
import { useUnikardSession } from "@/lib/demo-context";
import { MOCK_STUDENT } from "@/data/mockStudent";
import { cn } from "@/lib/utils";

export default function PerfilPage() {
  const router = useRouter();
  const {
    authenticated,
    logoutDemo,
    faceIdEnabled,
    setFaceIdEnabled,
    twoFactorEnabled,
    setTwoFactorEnabled,
    accessAlertsEnabled,
    setAccessAlertsEnabled,
    institutionalEmail,
  } = useUnikardSession();

  if (!authenticated) {
    return <LoginScreen />;
  }

  const initials = MOCK_STUDENT.name
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-5"
    >
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-mint">
          Seguridad & Tema
        </p>
        <h1 className="text-xl font-bold text-cloud">Mi Perfil</h1>
      </header>

      {/* Student Header Card */}
      <GlassCard variant="electric" className="flex items-center gap-4 p-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-mint/40 bg-gradient-to-br from-electric to-slate text-xl font-bold text-cloud">
          {initials}
        </div>
        <div className="min-w-0 space-y-1">
          <h2 className="truncate text-base font-bold text-cloud">{MOCK_STUDENT.name}</h2>
          <p className="truncate text-xs text-cloud/75">{MOCK_STUDENT.major}</p>
          <p className="truncate text-[11px] text-cloud/55">{MOCK_STUDENT.university}</p>
          <span className="inline-flex items-center gap-1 rounded-full border border-mint/45 bg-mint/15 px-2.5 py-0.5 text-[10px] font-semibold text-mint">
            <CheckCircle2 className="h-3 w-3" />
            Correo Institucional Verificado
          </span>
          {institutionalEmail && (
            <p className="truncate font-mono text-[10px] text-cloud/50">{institutionalEmail}</p>
          )}
        </div>
      </GlassCard>

      {/* Seguridad e Identidad Web3 */}
      <section className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-cloud/55">
          Seguridad e Identidad Web3
        </h3>

        <GlassCard className="divide-y divide-white/10">
          <SwitchRow
            icon={Fingerprint}
            title="Desbloqueo con FaceID / Huella"
            subtitle="Acceso biométrico rápido"
            checked={faceIdEnabled}
            onToggle={() => setFaceIdEnabled(!faceIdEnabled)}
          />
          <SwitchRow
            icon={Smartphone}
            title="Autenticación de 2 pasos (OTP)"
            subtitle="Validación institucional adicional"
            checked={twoFactorEnabled}
            onToggle={() => setTwoFactorEnabled(!twoFactorEnabled)}
          />
        </GlassCard>

        <GlassCard variant="mint" className="flex items-center justify-between p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-mint/15 text-mint">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-cloud">Billetera Solana Conectada</p>
              <p className="font-mono text-xs text-cloud/65">{MOCK_STUDENT.solana.walletShort}</p>
            </div>
          </div>
          <span className="rounded-full border border-mint/50 bg-mint/15 px-2.5 py-1 text-[10px] font-bold text-mint">
            {MOCK_STUDENT.solana.network}
          </span>
        </GlassCard>
      </section>

      {/* Preferencias */}
      <section className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-cloud/55">
          Preferencias
        </h3>

        <GlassCard className="divide-y divide-white/10">
          <div className="flex items-center justify-between px-4 py-3.5">
            <div className="flex items-center gap-3">
              <Moon className="h-4 w-4 text-electric" />
              <div>
                <p className="text-sm font-medium text-cloud">Apariencia</p>
                <p className="text-[11px] text-cloud/55">Dark Midnight (Oficial)</p>
              </div>
            </div>
            <span className="rounded-lg border border-white/10 bg-midnight/70 px-2.5 py-1 text-[11px] font-semibold text-mint">
              Activo
            </span>
          </div>

          <SwitchRow
            icon={Bell}
            title="Notificaciones de accesos"
            subtitle="Alertas al escanear tu QR"
            checked={accessAlertsEnabled}
            onToggle={() => setAccessAlertsEnabled(!accessAlertsEnabled)}
          />
        </GlassCard>

        <button
          type="button"
          onClick={() => {
            logoutDemo();
            router.push("/app");
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/35 bg-red-500/10 py-3 text-xs font-semibold text-red-300 transition-colors hover:bg-red-500/20"
        >
          <LogOut className="h-4 w-4" />
          Cerrar sesión
        </button>
      </section>
    </motion.div>
  );
}

function SwitchRow({
  icon: Icon,
  title,
  subtitle,
  checked,
  onToggle,
}: {
  icon: typeof Fingerprint;
  title: string;
  subtitle: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3.5">
      <div className="flex items-center gap-3">
        <Icon className="h-4 w-4 text-mint" />
        <div>
          <p className="text-sm font-medium text-cloud">{title}</p>
          <p className="text-[11px] text-cloud/55">{subtitle}</p>
        </div>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={onToggle}
        className={cn(
          "relative h-6 w-11 shrink-0 rounded-full transition-colors",
          checked ? "bg-mint" : "bg-slate"
        )}
      >
        <span
          className={cn(
            "block h-5 w-5 translate-y-0.5 rounded-full bg-midnight transition-transform",
            checked ? "translate-x-5" : "translate-x-0.5"
          )}
        />
      </button>
    </div>
  );
}
