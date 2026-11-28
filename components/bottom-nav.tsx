"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Award, QrCode, Bell, User } from "lucide-react";
import { useUnikardSession } from "@/lib/demo-context";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const pathname = usePathname();
  const { openQr } = useUnikardSession();

  const leftItems = [
    { href: "/app", label: "Inicio", icon: Home },
    { href: "/app/credenciales", label: "Credenciales", icon: Award },
  ];

  const rightItems = [
    { href: "/app/notificaciones", label: "Notificaciones", icon: Bell },
    { href: "/app/perfil", label: "Perfil", icon: User },
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-midnight/95 backdrop-blur-xl md:absolute md:inset-x-0 md:bottom-0">
      <div className="relative flex items-center justify-between px-2 pb-[env(safe-area-inset-bottom)]">
        {leftItems.map(({ href, label, icon: Icon }) => {
          const active = href === "/app" ? pathname === "/app" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-1 flex-col items-center gap-1 py-2.5 text-[10px] font-medium transition-colors",
                active ? "text-mint" : "text-cloud/55 hover:text-cloud/85"
              )}
            >
              <Icon className="h-5 w-5" />
              <span>{label}</span>
            </Link>
          );
        })}

        {/* Floating Central QR Button */}
        <div className="relative flex flex-1 flex-col items-center justify-end pb-1.5">
          <button
            type="button"
            onClick={() => openQr()}
            aria-label="Abrir código QR dinámico"
            className="mint-glow -mt-6 flex h-13 w-13 items-center justify-center rounded-full border-4 border-midnight bg-mint text-midnight transition-transform active:scale-95 hover:scale-105"
          >
            <QrCode className="h-5 w-5 stroke-[2.4]" />
          </button>
          <span className="mt-0.5 text-[10px] font-semibold leading-none text-mint">
            QR
          </span>
        </div>

        {rightItems.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-1 flex-col items-center gap-1 py-2.5 text-[10px] font-medium transition-colors",
                active ? "text-mint" : "text-cloud/55 hover:text-cloud/85"
              )}
            >
              <Icon className="h-5 w-5" />
              <span>{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
