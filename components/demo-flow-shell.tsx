"use client";

import React, { useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  BatteryCharging,
  Fingerprint,
  IdCard,
  LayoutGrid,
  QrCode,
  UserCheck,
  Wifi,
} from "lucide-react";
import { useUnikardSession } from "@/lib/demo-context";
import { cn } from "@/lib/utils";

interface FlowStep {
  id: number;
  title: string;
  subtitle: string;
  icon: typeof Fingerprint;
  href?: string;
}

const FLOW_STEPS: FlowStep[] = [
  { id: 1, title: "1. Login / Acceso", subtitle: "SSO & Biometría", icon: Fingerprint },
  { id: 2, title: "2. Dashboard", subtitle: "Inicio & Actividad", icon: LayoutGrid, href: "/app" },
  { id: 3, title: "3. Mi Carnet 3D", subtitle: "Anverso & Reverso", icon: IdCard, href: "/app/carnet" },
  { id: 4, title: "4. Código QR", subtitle: "Token Dinámico 30s", icon: QrCode },
  { id: 5, title: "5. Perfil", subtitle: "Seguridad & Tema", icon: UserCheck, href: "/app/perfil" },
  { id: 6, title: "6. Credenciales", subtitle: "Registros Verificados", icon: Award, href: "/app/credenciales" },
];

const emptySubscribe = () => () => {};

export function DemoFlowShell({
  children,
  bottomNav,
}: {
  children: React.ReactNode;
  bottomNav?: React.ReactNode;
}) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const pathname = usePathname();
  const router = useRouter();
  const { authenticated, qrOpen, openQr, closeQr, loginWithDemo, logoutDemo } = useUnikardSession();

  if (!mounted) {
    return <div className="min-h-dvh w-full bg-midnight" />;
  }

  let activeStep = 2;
  if (!authenticated) activeStep = 1;
  else if (qrOpen) activeStep = 4;
  else if (pathname.startsWith("/app/carnet")) activeStep = 3;
  else if (pathname.startsWith("/app/perfil")) activeStep = 5;
  else if (pathname.startsWith("/app/credenciales") || pathname.startsWith("/app/beneficios")) activeStep = 6;
  else activeStep = 2;

  const currentMeta = FLOW_STEPS.find((s) => s.id === activeStep) ?? FLOW_STEPS[1];

  function handleSelectStep(step: FlowStep) {
    if (step.id === 1) {
      closeQr();
      logoutDemo();
      router.push("/app");
      return;
    }
    if (!authenticated) {
      loginWithDemo();
    }
    if (step.id === 4) {
      openQr();
      return;
    }
    closeQr();
    if (step.href) {
      router.push(step.href);
    }
  }

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-6xl items-center justify-center md:gap-8 md:px-6 md:py-6">
      {/* Mobile App Frame (390px on desktop, full screen on mobile) */}
      <div className="relative flex min-h-dvh w-full flex-col overflow-hidden bg-midnight/95 md:h-[812px] md:min-h-0 md:w-[390px] md:shrink-0 md:rounded-[40px] md:border md:border-white/15 md:shadow-[0_24px_90px_rgba(0,0,0,0.75)]">
        {/* Desktop-only simulated iOS status bar */}
        <div className="hidden items-center justify-between px-6 pt-3 pb-1 text-[11px] font-semibold text-cloud/90 md:flex">
          <span>09:41</span>
          <div className="flex h-5 w-24 items-center justify-end rounded-full bg-black px-2">
            <span className="h-2 w-2 rounded-full bg-mint shadow-[0_0_8px_#36D9CF]" />
          </div>
          <div className="flex items-center gap-1.5 text-cloud/85">
            <Wifi className="h-3.5 w-3.5" />
            <BatteryCharging className="h-4 w-4 text-mint" />
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-5 pb-28 pt-3 md:pt-2">{children}</div>
        {authenticated && !qrOpen && bottomNav}
      </div>

      {/* Desktop Interactive Flow Switcher Panel */}
      <aside className="hidden w-full max-w-xl flex-col rounded-3xl border border-white/10 bg-[#141D33]/85 p-6 backdrop-blur-xl lg:flex">
        <div className="mb-4 flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-[0.12em] text-cloud/75">
            PANTALLAS DEL FLUJO (6)
          </span>
          <span className="text-xs font-semibold text-mint">
            {activeStep} / 6 • {currentMeta.title.replace(/^\d+\.\s*/, "")}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {FLOW_STEPS.map((step) => {
            const Icon = step.icon;
            const isActive = step.id === activeStep;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => handleSelectStep(step)}
                className={cn(
                  "flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all",
                  isActive
                    ? "border-electric bg-electric/20 shadow-[0_0_24px_rgba(103,87,245,0.28)]"
                    : "border-white/10 bg-slate/30 hover:border-white/25 hover:bg-slate/50"
                )}
              >
                <div
                  className={cn(
                    "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                    isActive
                      ? "bg-electric text-cloud"
                      : step.id === 3 || step.id === 4
                        ? "bg-mint/15 text-mint"
                        : "bg-electric/15 text-electric"
                  )}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-cloud">{step.title}</p>
                  <p className="truncate text-xs text-cloud/55">{step.subtitle}</p>
                </div>
              </button>
            );
          })}
        </div>

        <p className="mt-4 text-xs text-cloud/45">
          Vista de demostración Mobile-First (390px). En dispositivos móviles se oculta este panel y la app ocupa toda la pantalla.
        </p>
      </aside>
    </div>
  );
}
