"use client";

import BaseTooltip, { TooltipData } from "../BaseTooltip";

interface DefenseDownTooltipProps {
  children: React.ReactNode;
  className?: string;
  stacks?: number;
}

const getDefenseDownData = (stacks: number = 1): TooltipData => ({
  name: "Defense Down",
  icon: "🛡️",
  color: "text-red-400",
  description: `Reduces target's defense by ${stacks} level(s).`,
  effects: [
    `-${stacks} Defense Level`,
    "Makes target take more damage",
    "Stacks additively with other Defense Level effects",
  ],
  trigger: "Applied by various skills and effects",
  synergy: "Works with all damage-dealing skills",
});

export default function DefenseDownTooltip({
  children,
  className = "",
  stacks = 1,
}: DefenseDownTooltipProps) {
  return (
    <BaseTooltip
      tooltipData={getDefenseDownData(stacks)}
      className={`text-red-400 hover:text-red-300 ${className}`}
    >
      {children}
    </BaseTooltip>
  );
}
