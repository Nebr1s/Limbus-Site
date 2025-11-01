"use client";

import BaseTooltip, { TooltipData } from "../BaseTooltip";

interface BleedTooltipProps {
  children: React.ReactNode;
  className?: string;
}

const bleedData: TooltipData = {
  name: "Bleed",
  icon: "🩸",
  color: "text-red-400",
  description: "A damage-over-time status effect.",
  effects: [
    "Deals damage at the start of each turn",
    "Damage scales with Bleed Count",
    "Stacks up to 10 times",
  ],
  trigger: "Applied by Bleed-based skills and effects",
  burstEffect: "When Bleed Count reaches 5+, deals additional damage",
  synergy: "Works with Bleed-based skills and passives",
};

export default function BleedTooltip({
  children,
  className = "",
}: BleedTooltipProps) {
  return (
    <BaseTooltip
      tooltipData={bleedData}
      className={`text-red-400 hover:text-red-300 ${className}`}
    >
      {children}
    </BaseTooltip>
  );
}
