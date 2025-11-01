"use client";

import BaseTooltip, { TooltipData } from "../BaseTooltip";

interface TremorTooltipProps {
  children: React.ReactNode;
  className?: string;
}

const tremorData: TooltipData = {
  name: "Tremor",
  icon: "🔥",
  color: "text-ripe-lemon",
  description: "A status effect that builds up on enemies.",
  effects: [
    "Accumulates on targets when applied",
    "Can be applied multiple times per turn",
    "Synergizes with Tremor-based skills and passives",
  ],
  trigger: "When Tremor Count reaches 6+, triggers Tremor Burst",
  burstEffect: "Deals damage and reduces target's Tremor Count by 1",
  synergy: "Works with Tremor-based skills and passives",
};

export default function TremorTooltip({
  children,
  className = "",
}: TremorTooltipProps) {
  return (
    <BaseTooltip
      tooltipData={tremorData}
      className={`text-blue-400 hover:text-blue-300 ${className}`}
    >
      {children}
    </BaseTooltip>
  );
}
