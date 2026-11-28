"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { LAMPORTS_PER_SOL } from "@solana/web3.js";
import { motion } from "framer-motion";
import {
  Bell,
  CheckCircle2,
  Coins,
  ExternalLink,
  Fingerprint,
  LogOut,
  Moon,
  Save,
  Smartphone,
  Stamp,
  Wallet,
} from "lucide-react";
import { GlassCard } from "@/components/glass-card";
import { WalletButton } from "@/components/wallet-button";
import { LoginScreen } from "@/components/screens/login-screen";
import { useUnikardSession } from "@/lib/demo-context";
import { MOCK_STUDENT } from "@/data/mockStudent";
import { fetchCredentialsByStudent, fetchProfile } from "@/lib/data";
import { PROGRAM_ID, shortAddress } from "@/lib/config";
import type { Credential, Profile } from "@/lib/types";
import { cn } from "@/lib/utils";

export default function PerfilPage() {
  const router = useRouter();
  const { connection } = useConnection();
  const { publicKey, connected } = useWallet();
  const {
    authenticated,
    isDemo,
    logoutDemo,
    faceIdEnabled,
    setFaceIdEnabled,
    twoFactorEnabled,
    setTwoFactorEnabled,
    accessAlertsEnabled,
    setAccessAlertsEnabled,
    institutionalEmail,
  } = useUnikardSession();

  const [realProfile, setRealProfile] = useState<Profile | null>(null);
  const [realCredential, setRealCredential] = useState<Credential | null>(null);
  const [nameInput, setNameInput] = useState("");
  const [savingName, setSavingName] = useState(false);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  const [solBalance, setSolBalance] = useState<number | null>(null);
  const [airdropping, setAirdropping] = useState(false);
  const [airdropMsg, setAirdropMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!connected || !publicKey) return;
    let cancelled = false;
    const addr = publicKey.toBase58();

    connection
      .getBalance(publicKey)
      .then((lamports) => {
        if (!cancelled) setSolBalance(lamports / LAMPORTS_PER_SOL);
      })
      .catch(() => {});

    Promise.all([fetchProfile(addr), fetchCredentialsByStudent(addr)]).then(([p, creds]) => {
      if (cancelled) return;
      setRealProfile(p);
      if (p?.display_name) setNameInput(p.display_name);
      const campus =
        creds.find((c) => c.type === "campus_id" && c.status === "active") ?? creds[0] ?? null;
      setRealCredential(campus);
    });

    return () => {
      cancelled = true;
    };
  }, [connected, publicKey, connection]);

  if (!authenticated) {
    return <LoginScreen />;
  }

  async function saveProfileName(e: React.FormEvent) {
    e.preventDefault();
    if (!publicKey || !nameInput.trim()) return;
    setSavingName(true);
    setSaveMsg(null);
    try {
      const res = await fetch("/api/profiles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          wallet: publicKey.toBase58(),
          display_name: nameInput.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "No se pudo guardar");
      setRealProfile(data.profile);
      setSaveMsg("Nombre guardado en Supabase.");
    } catch (err) {
      setSaveMsg(err instanceof Error ? err.message : "Error al guardar");
    } finally {
      setSavingName(false);
    }
  }

  async function requestAirdrop() {
    if (!publicKey) return;
    setAirdropping(true);
    setAirdropMsg(null);
    try {
      const sig = await connection.requestAirdrop(publicKey, LAMPORTS_PER_SOL);
      await connection.confirmTransaction(sig, "confirmed");
      const lamports = await connection.getBalance(publicKey);
      setSolBalance(lamports / LAMPORTS_PER_SOL);
      setAirdropMsg("1 SOL recibido en Devnet.");
    } catch {
      setAirdropMsg("Faucet ocupado. Usa faucet.solana.com si falla.");
    } finally {
      setAirdropping(false);
    }
  }

  const displayName = isDemo
    ? MOCK_STUDENT.name
    : realProfile?.display_name ||
      realCredential?.student_name ||
      (publicKey ? shortAddress(publicKey.toBase58(), 6) : "Estudiante");

  const displayMajor = isDemo
    ? MOCK_STUDENT.major
    : realCredential?.major || "Wallet Solana Devnet";

  const displayUni = isDemo
    ? MOCK_STUDENT.university
    : realCredential?.document?.institutionName || "Red UNIKARD";

  const initials =
    isDemo || realProfile?.display_name || realCredential?.student_name
      ? displayName
          .split(" ")
          .slice(0, 2)
          .map((p) => p[0])
          .join("")
          .toUpperCase()
      : "UK";

  const walletDisplay =
    connected && publicKey ? shortAddress(publicKey.toBase58(), 6) : "Modo Demo (Sin wallet)";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-5"
    >
      <header>
        <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-mint">
          Seguridad & Web3
        </p>
        <h1 className="text-xl font-bold text-cloud">Mi Perfil</h1>
      </header>

      {/* Student Header Card */}
      <GlassCard variant="electric" className="flex items-center gap-4 p-4">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-mint/40 bg-gradient-to-br from-electric to-slate text-xl font-bold text-cloud">
          {initials}
        </div>
        <div className="min-w-0 space-y-1">
          <h2 className="truncate text-base font-bold text-cloud">{displayName}</h2>
          <p className="truncate text-xs text-cloud/75">{displayMajor}</p>
          <p className="truncate text-[11px] text-cloud/55">{displayUni}</p>
          <span className="inline-flex items-center gap-1 rounded-full border border-mint/45 bg-mint/15 px-2.5 py-0.5 text-[10px] font-semibold text-mint">
            <CheckCircle2 className="h-3 w-3" />
            {isDemo ? "Correo Institucional Verificado" : "Wallet Solana Activa"}
          </span>
          {institutionalEmail && isDemo && (
            <p className="truncate font-mono text-[10px] text-cloud/50">{institutionalEmail}</p>
          )}
        </div>
      </GlassCard>

      {/* Real Profile Editor when real wallet connected */}
      {connected && publicKey && (
        <GlassCard className="p-4">
          <form onSubmit={saveProfileName} className="space-y-2.5">
            <label
              htmlFor="real-display-name"
              className="block text-[11px] font-bold uppercase tracking-wider text-cloud/65"
            >
              Personalizar tu nombre (Supabase)
            </label>
            <div className="flex gap-2">
              <input
                id="real-display-name"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Ej. Tu nombre completo"
                className="h-10 flex-1 rounded-xl border border-white/15 bg-midnight/75 px-3 text-xs text-cloud focus:border-mint/60 focus:outline-none"
              />
              <button
                type="submit"
                disabled={savingName || !nameInput.trim()}
                className="inline-flex items-center gap-1.5 rounded-xl bg-electric px-3.5 text-xs font-semibold text-cloud hover:bg-electric/90 disabled:opacity-50"
              >
                <Save className="h-3.5 w-3.5" />
                {savingName ? "…" : "Guardar"}
              </button>
            </div>
            {saveMsg && <p className="text-[11px] text-mint">{saveMsg}</p>}
          </form>
        </GlassCard>
      )}

      {/* Billetera Solana Real & Contrato */}
      <section className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-cloud/55">
          Billetera Solana & Contrato Devnet
        </h3>

        <GlassCard variant="mint" className="space-y-3 p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-mint/15 text-mint">
                <Wallet className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-cloud">
                  {connected ? "Wallet Conectada" : "Conecta tu Wallet real"}
                </p>
                <p className="truncate font-mono text-[11px] text-cloud/70">{walletDisplay}</p>
              </div>
            </div>
            <span className="shrink-0 rounded-full border border-mint/50 bg-mint/15 px-2.5 py-1 text-[10px] font-bold text-mint">
              Devnet
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <WalletButton />
            {connected && publicKey && (
              <button
                type="button"
                onClick={requestAirdrop}
                disabled={airdropping}
                className="inline-flex items-center gap-1.5 rounded-xl border border-mint/40 bg-mint/15 px-3 py-2 text-xs font-semibold text-mint hover:bg-mint/25 disabled:opacity-50"
              >
                <Coins className="h-3.5 w-3.5" />
                {airdropping ? "Enviando…" : "Airdrop 1 SOL"}
              </button>
            )}
          </div>

          {connected && solBalance !== null && (
            <div className="flex items-center justify-between rounded-xl bg-midnight/60 px-3 py-2 text-xs">
              <span className="text-cloud/60">Saldo Devnet</span>
              <span className="font-mono font-bold text-mint">{solBalance.toFixed(4)} SOL</span>
            </div>
          )}

          {airdropMsg && <p className="text-[11px] text-mint">{airdropMsg}</p>}

          <div className="flex items-center justify-between border-t border-white/10 pt-2.5 text-[11px]">
            <span className="text-cloud/55">Contrato Anchor:</span>
            <a
              href={`https://explorer.solana.com/address/${PROGRAM_ID}?cluster=devnet`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-mono text-mint hover:underline"
            >
              {shortAddress(PROGRAM_ID, 6)} <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </GlassCard>

        <Link
          href="/app/emitir"
          className="flex items-center justify-between rounded-2xl border border-electric/40 bg-electric/15 p-3.5 text-xs font-semibold text-cloud transition-colors hover:bg-electric/25"
        >
          <span className="flex items-center gap-2">
            <Stamp className="h-4 w-4 text-mint" />
            Panel del Emisor (Emitir / Revocar on-chain)
          </span>
          <span className="text-mint">Abrir →</span>
        </Link>
      </section>

      {/* Seguridad & Preferencias */}
      <section className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-cloud/55">
          Seguridad y Preferencias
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
