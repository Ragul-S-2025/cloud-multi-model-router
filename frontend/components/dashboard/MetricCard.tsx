import React from "react";
import type { LucideIcon } from "lucide-react";

interface MetricCardProps {
  label: string;
  value: string;
  subtext?: string;
  icon: LucideIcon;
  tone?: "default" | "success" | "danger" | "accent";
}

const TONE_STYLES: Record<NonNullable<MetricCardProps["tone"]>, string> = {
  default: "text-zinc-300 bg-zinc-800/70",
  success: "text-emerald-400 bg-emerald-500/15",
  danger: "text-rose-400 bg-rose-500/15",
  accent: "text-indigo-400 bg-indigo-500/15",
};

export function MetricCard({
  label,
  value,
  subtext,
  icon: Icon,
  tone = "default",
}: MetricCardProps) {
  return (
    <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/50 p-5 transition-colors hover:border-zinc-700/80">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-zinc-400">{label}</p>
        <div
          className={`flex h-8 w-8 items-center justify-center rounded-lg ${TONE_STYLES[tone]}`}
        >
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight text-zinc-100">
        {value}
      </p>
      {subtext && <p className="mt-1 text-xs text-zinc-500">{subtext}</p>}
    </div>
  );
}
