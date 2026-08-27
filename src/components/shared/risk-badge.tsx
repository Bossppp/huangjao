import { AlertTriangle, ShieldAlert, ShieldCheck } from "lucide-react";
import type { RiskLevel } from "@/lib/api/types";

const RISK_ICON: Record<RiskLevel, React.ReactNode> = {
  low: <ShieldCheck className="size-5" />,
  medium: <ShieldAlert className="size-5" />,
  high: <AlertTriangle className="size-5" />,
};

const RISK_ICON_BG: Record<RiskLevel, string> = {
  low: "bg-emerald-200/70 text-emerald-700",
  medium: "bg-amber-200/70 text-amber-700",
  high: "bg-red-200/70 text-red-700",
};

export function riskIcon(riskLevel: RiskLevel) {
  return RISK_ICON[riskLevel];
}

export function riskIconBg(riskLevel: RiskLevel) {
  return RISK_ICON_BG[riskLevel];
}
