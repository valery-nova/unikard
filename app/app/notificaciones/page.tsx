"use client";

import { Bell, CheckCircle2, Gift, ShieldCheck, Sparkles } from "lucide-react";
import { GlassCard } from "@/components/glass-card";
import { ConnectGate } from "@/components/connect-gate";
import { useUnikardSession } from "@/lib/demo-context";

const NOTIFICATIONS = [
  {
    id: "n1",
    title: "Credencial verificada en Solana Devnet",
    desc: "Tu Carnet Universitario 2026-II está activo y listo para escaneo QR.",
    time: "Hace 2h",
    icon: ShieldCheck,
    accent: "text-mint",
  },
  {
    id: "n2",
    title: "Beneficio canjeado: Cafetería Central",
    desc: "Aplicaste 20% de descuento estudiantil con tu UNIKARD.",
    time: "Hoy · 10:12",
    icon: Gift,
    accent: "text-electric",
  },
  {
    id: "n3",
    title: "Beca Excelencia Académica renovada",
    desc: "Cobertura del 50% vigente para el semestre 2026-II.",
    time: "Ayer",
    icon: Sparkles,
    accent: "text-mint",
  },
  {
    id: "n4",
    title: "Acceso registrado: Biblioteca Central",
    desc: "Ingreso validado mediante código QR dinámico.",
    time: "Hace 2 días",
    icon: CheckCircle2,
    accent: "text-mint",
  },
];

export default function NotificacionesPage() {
  const { isConnectedOrDemo } = useUnikardSession();

  if (!isConnectedOrDemo) {
    return <ConnectGate title="Conecta tu wallet para ver alertas" />;
  }

  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.15em] text-mint">Actividad</p>
          <h1 className="text-xl font-bold text-cloud">Notificaciones</h1>
        </div>
        <Bell className="h-5 w-5 text-mint" />
      </header>

      <div className="space-y-2.5">
        {NOTIFICATIONS.map(({ id, title, desc, time, icon: Icon, accent }) => (
          <GlassCard key={id} className="flex items-start gap-3 p-4">
            <div className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-midnight/70 ${accent}`}>
              <Icon className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-cloud">{title}</p>
                <span className="shrink-0 text-[10px] text-cloud/45">{time}</span>
              </div>
              <p className="mt-0.5 text-xs text-cloud/65">{desc}</p>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
