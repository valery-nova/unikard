import { Badge } from "@/components/ui/badge";
import { CheckCircle2, XCircle, Clock, HelpCircle } from "lucide-react";

export type VerifyState = "valid" | "revoked" | "expired" | "mismatch" | "notfound" | "loading";

const config: Record<VerifyState, { label: string; className: string; icon: typeof CheckCircle2 }> = {
  valid: { label: "Verificada", className: "bg-mint/15 text-mint border-mint/40", icon: CheckCircle2 },
  revoked: { label: "Revocada", className: "bg-red-500/15 text-red-400 border-red-500/40", icon: XCircle },
  expired: { label: "Vencida", className: "bg-amber-500/15 text-amber-400 border-amber-500/40", icon: Clock },
  mismatch: { label: "No coincide", className: "bg-red-500/15 text-red-400 border-red-500/40", icon: XCircle },
  notfound: { label: "No encontrada", className: "bg-slate/40 text-cloud/60 border-slate", icon: HelpCircle },
  loading: { label: "Verificando…", className: "bg-slate/40 text-cloud/60 border-slate", icon: Clock },
};

export function StatusBadge({ state }: { state: VerifyState }) {
  const { label, className, icon: Icon } = config[state];
  return (
    <Badge variant="outline" className={`gap-1.5 ${className}`}>
      <Icon className="h-3.5 w-3.5" />
      {label}
    </Badge>
  );
}
