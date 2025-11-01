"use client";

import BaseTooltip, { TooltipData } from "../BaseTooltip";

interface TremorScorchTooltipProps {
  children: React.ReactNode;
  className?: string;
}

const tremorScorchData: TooltipData = {
  name: "Tremor → Scorch",
  icon: "🔥",
  color: "text-orange-400",
  description: "Converts Tremor Count into Scorch Count.",
  effects: [
    "Consumes all Tremor Count on target",
    "Converts to equal amount of Scorch Count",
    "Scorch deals fire damage over time",
  ],
  trigger: "Applied by specific conversion skills",
  burstEffect: "Immediate conversion with no damage loss",
  synergy: "Works with both Tremor and Scorch-based builds",
};

export default function TremorScorchTooltip({
  children,
  className = "",
}: TremorScorchTooltipProps) {
  return (
    <BaseTooltip
      tooltipData={tremorScorchData}
      className={`text-orange-400 hover:text-orange-300 ${className}`}
    >
      {children}
    </BaseTooltip>
  );
}
