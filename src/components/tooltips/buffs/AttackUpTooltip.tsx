"use client";

import BaseTooltip, { TooltipData } from "../BaseTooltip";

interface AttackUpTooltipProps {
  children: React.ReactNode;
  className?: string;
  stacks?: number;
}

const getAttackUpData = (stacks: number = 1): TooltipData => ({
  name: "Attack Up",
  icon: "⚔️",
  color: "text-green-400",
  description: `Increases damage dealt by ${stacks} level(s).`,
  effects: [
    `+${stacks} Offense Level`,
    "Affects all damage types",
    "Stacks additively with other Offense Level effects",
  ],
  trigger: "Applied by various skills and passives",
  synergy: "Works with all damage-dealing skills",
});

export default function AttackUpTooltip({
  children,
  className = "",
  stacks = 1,
}: AttackUpTooltipProps) {
  return (
    <BaseTooltip
      tooltipData={getAttackUpData(stacks)}
      className={`text-green-400 hover:text-green-300 ${className}`}
    >
      {children}
    </BaseTooltip>
  );
}
