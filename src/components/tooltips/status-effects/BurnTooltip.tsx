"use client";

import BaseTooltip, { TooltipData } from "../BaseTooltip";

interface BurnTooltipProps {
  children: React.ReactNode;
  className?: string;
}

const burnData: TooltipData = {
  name: "Burn",
  icon: "🔥",
  color: "text-orange-400",
  description: "A fire-based damage-over-time status effect.",
  effects: [
    "Deals fire damage at the start of each turn",
    "Damage scales with Burn Count",
    "Stacks up to 10 times",
  ],
  trigger: "Applied by Burn-based skills and effects",
  burstEffect: "When Burn Count reaches 5+, deals additional fire damage",
  synergy: "Works with Burn-based skills and passives",
};

export default function BurnTooltip({
  children,
  className = "",
}: BurnTooltipProps) {
  return (
    <BaseTooltip
      tooltipData={burnData}
      className={`text-orange-400 hover:text-orange-300 ${className}`}
    >
      {children}
    </BaseTooltip>
  );
}
