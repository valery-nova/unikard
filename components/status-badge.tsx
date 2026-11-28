import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, Clock, HelpCircle } from "lucide-react";

export type VerifyState = "valid" | "revoked" | "expired" | "mismatch" | "notfound" | "loading";

const config: Record<VerifyState, { label: string; className: string; icon: typeof CheckCircle2 }> = {
  valid: {
    label: "Verificado",
    className: "border-mint/50 bg-mint/15 text-mint shadow-[0_0_12px_rgba(54,217,207,0.2)]",
    icon: CheckCircle2,
  },
  revoked: {
    label: "Revocada",
    className: "border-red-500/45 bg-red-500/15 text-red-400",
    icon: XCircle,
  },
  expired: {
    label: "Vencida",
    className: "border-amber-500/45 bg-amber-500/15 text-amber-300",
    icon: Clock,
  },
  mismatch: {
    label: "No coincide",
    className: "border-red-500/45 bg-red-500/15 text-red-400",
    icon: XCircle,
  },
  notfound: {
    label: "No encontrada",
    className: "border-slate bg-slate/45 text-cloud/60",
    icon: HelpCircle,
  },
  loading: {
    label: "Verificando…",
    className: "border-slate bg-slate/45 text-cloud/60",
    icon: Clock,
  },
};

export function StatusBadge({
  state,
  labelOverride,
}: {
  state: VerifyState;
  labelOverride?: string;
}) {
  const { label, className, icon: Icon } = config[state];
  return (
    <Badge variant="outline" className={`gap-1.5 px-2.5 py-0.5 text-xs font-medium ${className}`}>
      <Icon className="h-3.5 w-3.5" />
      {labelOverride ?? label}
    </Badge>
  );
}
