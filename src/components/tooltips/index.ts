// Base tooltip component
export { default as BaseTooltip } from "./BaseTooltip";
export type { TooltipData } from "./BaseTooltip";

// Status effect tooltips
export { default as TremorTooltip } from "./status-effects/TremorTooltip";
export { default as SinkingTooltip } from "./status-effects/SinkingTooltip";
export { default as BleedTooltip } from "./status-effects/BleedTooltip";
export { default as BurnTooltip } from "./status-effects/BurnTooltip";

// Buff/Debuff tooltips
export { default as AttackUpTooltip } from "./buffs/AttackUpTooltip";
export { default as DefenseDownTooltip } from "./buffs/DefenseDownTooltip";

// Conversion tooltips
export { default as TremorScorchTooltip } from "./conversions/TremorScorchTooltip";

// Unique tooltips
export { default as CharacterUniqueTooltip } from "./unique/CharacterUniqueTooltip";

// Registry and utilities
export { default as TooltipRegistry } from "./TooltipRegistry";
export { detectTooltipType, extractStacks } from "./TooltipRegistry";
export type { TooltipType } from "./TooltipRegistry";
