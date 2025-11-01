"use client";

import { ReactNode } from "react";
import TremorTooltip from "./status-effects/TremorTooltip";
import SinkingTooltip from "./status-effects/SinkingTooltip";
import BleedTooltip from "./status-effects/BleedTooltip";
import BurnTooltip from "./status-effects/BurnTooltip";
import AttackUpTooltip from "./buffs/AttackUpTooltip";
import DefenseDownTooltip from "./buffs/DefenseDownTooltip";
import TremorScorchTooltip from "./conversions/TremorScorchTooltip";
import CharacterUniqueTooltip from "./unique/CharacterUniqueTooltip";
import { TooltipData } from "./BaseTooltip";

export type TooltipType = 
  | "tremor"
  | "sinking"
  | "bleed"
  | "burn"
  | "attack-up"
  | "defense-down"
  | "tremor-scorch"
  | "character-unique";

interface TooltipRegistryProps {
  type: TooltipType;
  children: ReactNode;
  className?: string;
  stacks?: number;
  characterName?: string;
  customData?: TooltipData;
}

export default function TooltipRegistry({
  type,
  children,
  className = "",
  stacks,
  characterName,
  customData,
}: TooltipRegistryProps) {
  switch (type) {
    case "tremor":
      return <TremorTooltip className={className}>{children}</TremorTooltip>;
    
    case "sinking":
      return <SinkingTooltip className={className}>{children}</SinkingTooltip>;
    
    case "bleed":
      return <BleedTooltip className={className}>{children}</BleedTooltip>;
    
    case "burn":
      return <BurnTooltip className={className}>{children}</BurnTooltip>;
    
    case "attack-up":
      return <AttackUpTooltip className={className} stacks={stacks}>{children}</AttackUpTooltip>;
    
    case "defense-down":
      return <DefenseDownTooltip className={className} stacks={stacks}>{children}</DefenseDownTooltip>;
    
    case "tremor-scorch":
      return <TremorScorchTooltip className={className}>{children}</TremorScorchTooltip>;
    
    case "character-unique":
      if (!characterName || !customData) {
        throw new Error("Character name and custom data are required for character-unique tooltips");
      }
      return (
        <CharacterUniqueTooltip
          characterName={characterName}
          tooltipData={customData}
          className={className}
        >
          {children}
        </CharacterUniqueTooltip>
      );
    
    default:
      return <span className={className}>{children}</span>;
  }
}

// Helper function to detect tooltip type from effect text
export function detectTooltipType(effect: string): TooltipType | null {
  const lowerEffect = effect.toLowerCase();
  
  if (lowerEffect.includes("tremor") && lowerEffect.includes("scorch")) {
    return "tremor-scorch";
  }
  if (lowerEffect.includes("tremor")) {
    return "tremor";
  }
  if (lowerEffect.includes("sinking")) {
    return "sinking";
  }
  if (lowerEffect.includes("bleed")) {
    return "bleed";
  }
  if (lowerEffect.includes("burn")) {
    return "burn";
  }
  if (lowerEffect.includes("attack up") || lowerEffect.includes("offense level")) {
    return "attack-up";
  }
  if (lowerEffect.includes("defense down") || lowerEffect.includes("defense level")) {
    return "defense-down";
  }
  
  return null;
}

// Helper function to extract stacks from effect text
export function extractStacks(effect: string): number {
  const match = effect.match(/(\d+)/);
  return match ? parseInt(match[1], 10) : 1;
}
