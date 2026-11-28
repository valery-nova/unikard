"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, IdCard, Award, Gift, Stamp } from "lucide-react";

const items = [
  { href: "/app", label: "Inicio", icon: Home },
  { href: "/app/carnet", label: "Carnet", icon: IdCard },
  { href: "/app/credenciales", label: "Logros", icon: Award },
  { href: "/app/beneficios", label: "Beneficios", icon: Gift },
  { href: "/app/emitir", label: "Emitir", icon: Stamp },
];

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-slate/60 bg-midnight/95 backdrop-blur">
      <div className="mx-auto flex max-w-md items-stretch justify-between px-2 pb-[env(safe-area-inset-bottom)]">
        {items.map(({ href, label, icon: Icon }) => {
          const active = href === "/app" ? pathname === "/app" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] ${
                active ? "text-mint" : "text-cloud/50"
              }`}
            >
              <Icon className="h-5 w-5" />
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
