import * as React from "react";
import { cn } from "@/lib/utils";

export interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "electric" | "mint" | "subtle";
}

const variantClasses: Record<NonNullable<GlassCardProps["variant"]>, string> = {
  default:
    "border-cloud/12 bg-slate/40 shadow-[0_8px_32px_rgba(8,12,24,0.45)]",
  electric:
    "border-electric/40 bg-gradient-to-br from-electric/25 via-slate/45 to-slate/30 shadow-[0_8px_32px_rgba(103,87,245,0.22)]",
  mint:
    "border-mint/40 bg-gradient-to-br from-mint/15 via-slate/45 to-electric/15 shadow-[0_8px_32px_rgba(54,217,207,0.18)]",
  subtle:
    "border-cloud/8 bg-slate/25 shadow-[0_4px_20px_rgba(8,12,24,0.3)]",
};

export function GlassCard({
  className,
  variant = "default",
  children,
  ...props
}: GlassCardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border backdrop-blur-xl transition-all duration-200",
        variantClasses[variant],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
