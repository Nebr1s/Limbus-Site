"use client";

import BaseTooltip, { TooltipData } from "../BaseTooltip";

interface SinkingTooltipProps {
  children: React.ReactNode;
  className?: string;
}

const sinkingData: TooltipData = {
  name: "Sinking",
  icon: "🌊",
  color: "text-blue-400",
  description: "A status effect that reduces target's damage output.",
  effects: [
    "Reduces target's damage by 1 per stack",
    "Stacks up to 10 times",
    "Lasts until end of turn",
  ],
  trigger: "Applied by Sinking-based skills and effects",
  burstEffect: "When Sinking Count reaches 5+, deals additional damage",
  synergy: "Works with Sinking-based skills and passives",
};

export default function SinkingTooltip({
  children,
  className = "",
}: SinkingTooltipProps) {
  return (
    <BaseTooltip
      tooltipData={sinkingData}
      className={`text-blue-400 hover:text-blue-300 ${className}`}
    >
      {children}
    </BaseTooltip>
  );
}
