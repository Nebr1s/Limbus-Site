# Tooltip System

A comprehensive tooltip system for Limbus Company effects, organized into logical subfolders for maintainability and extensibility.

## Structure

```
src/components/tooltips/
├── BaseTooltip.tsx              # Base tooltip component with common functionality
├── TooltipRegistry.tsx          # Registry for dynamic tooltip selection
├── index.ts                     # Exports all tooltip components
├── README.md                    # This file
├── status-effects/              # Status effect tooltips
│   ├── TremorTooltip.tsx
│   ├── SinkingTooltip.tsx
│   ├── BleedTooltip.tsx
│   └── BurnTooltip.tsx
├── buffs/                       # Buff/Debuff tooltips
│   ├── AttackUpTooltip.tsx
│   └── DefenseDownTooltip.tsx
├── conversions/                 # Status effect conversion tooltips
│   └── TremorScorchTooltip.tsx
└── unique/                      # Character-specific unique tooltips
    └── CharacterUniqueTooltip.tsx
```

## Usage

### Basic Usage

```tsx
import { TremorTooltip, AttackUpTooltip } from "@/components/tooltips";

// Simple tooltip
<TremorTooltip>Tremor +3</TremorTooltip>

// Tooltip with stacks
<AttackUpTooltip stacks={2}>Attack Up +2</AttackUpTooltip>
```

### Using the Registry

```tsx
import { TooltipRegistry } from "@/components/tooltips";

// Dynamic tooltip selection
<TooltipRegistry type="tremor" stacks={3}>
  Tremor +3
</TooltipRegistry>

// Character-specific tooltip
<TooltipRegistry
  type="character-unique"
  characterName="Yi Sang"
  customData={{
    name: "Blade Resonance",
    icon: "⚔️",
    color: "text-blue-400",
    description: "Unique passive effect",
    effects: ["Special effect 1", "Special effect 2"]
  }}
>
  Blade Resonance
</TooltipRegistry>
```

### Automatic Effect Parsing

The `renderEffectText` function automatically detects and applies tooltips to effect strings:

```tsx
// This will automatically wrap "Tremor" with a TremorTooltip
renderEffectText("Inflict 3 Tremor on target");

// This will wrap both "Tremor" and "Attack Up" with appropriate tooltips
renderEffectText("Tremor +2, Attack Up +1");
```

## Adding New Tooltips

### 1. Status Effects

Create a new file in `status-effects/`:

```tsx
// src/components/tooltips/status-effects/PoisonTooltip.tsx
"use client";

import BaseTooltip, { TooltipData } from "../BaseTooltip";

interface PoisonTooltipProps {
  children: React.ReactNode;
  className?: string;
}

const poisonData: TooltipData = {
  name: "Poison",
  icon: "☠️",
  color: "text-green-400",
  description: "A damage-over-time status effect.",
  effects: [
    "Deals damage at the start of each turn",
    "Damage scales with Poison Count",
    "Stacks up to 10 times",
  ],
  trigger: "Applied by Poison-based skills and effects",
  burstEffect: "When Poison Count reaches 5+, deals additional damage",
  synergy: "Works with Poison-based skills and passives",
};

export default function PoisonTooltip({
  children,
  className = "",
}: PoisonTooltipProps) {
  return (
    <BaseTooltip
      tooltipData={poisonData}
      className={`text-green-400 hover:text-green-300 ${className}`}
    >
      {children}
    </BaseTooltip>
  );
}
```

### 2. Buffs/Debuffs

Create a new file in `buffs/`:

```tsx
// src/components/tooltips/buffs/SpeedUpTooltip.tsx
"use client";

import BaseTooltip, { TooltipData } from "../BaseTooltip";

interface SpeedUpTooltipProps {
  children: React.ReactNode;
  className?: string;
  stacks?: number;
}

const getSpeedUpData = (stacks: number = 1): TooltipData => ({
  name: "Speed Up",
  icon: "⚡",
  color: "text-yellow-400",
  description: `Increases speed by ${stacks} level(s).`,
  effects: [
    `+${stacks} Speed Level`,
    "Affects turn order",
    "Stacks additively with other Speed Level effects",
  ],
  trigger: "Applied by various skills and passives",
  synergy: "Works with all speed-based mechanics",
});

export default function SpeedUpTooltip({
  children,
  className = "",
  stacks = 1,
}: SpeedUpTooltipProps) {
  return (
    <BaseTooltip
      tooltipData={getSpeedUpData(stacks)}
      className={`text-yellow-400 hover:text-yellow-300 ${className}`}
    >
      {children}
    </BaseTooltip>
  );
}
```

### 3. Update the Registry

Add the new tooltip to `TooltipRegistry.tsx`:

```tsx
// Add to TooltipType
export type TooltipType =
  | "tremor"
  | "sinking"
  | "bleed"
  | "burn"
  | "attack-up"
  | "defense-down"
  | "tremor-scorch"
  | "character-unique"
  | "poison"        // Add new type
  | "speed-up";     // Add new type

// Add to switch statement
case "poison":
  return <PoisonTooltip className={className}>{children}</PoisonTooltip>;

case "speed-up":
  return <SpeedUpTooltip className={className} stacks={stacks}>{children}</SpeedUpTooltip>;
```

### 4. Update Pattern Detection

Add patterns to `renderEffectText` in the character page:

```tsx
const patterns = [
  { regex: /(Tremor)/g, type: "tremor" as const },
  { regex: /(Sinking)/g, type: "sinking" as const },
  { regex: /(Bleed)/g, type: "bleed" as const },
  { regex: /(Burn)/g, type: "burn" as const },
  { regex: /(Attack Up|Offense Level)/g, type: "attack-up" as const },
  { regex: /(Defense Down|Defense Level)/g, type: "defense-down" as const },
  { regex: /(Poison)/g, type: "poison" as const }, // Add new pattern
  { regex: /(Speed Up|Speed Level)/g, type: "speed-up" as const }, // Add new pattern
];
```

## Customization

### BaseTooltip Props

- `children`: Content to wrap with tooltip
- `tooltipData`: TooltipData object with all tooltip information
- `className`: Additional CSS classes
- `position`: Tooltip position ("top" | "bottom" | "left" | "right")

### TooltipData Interface

```tsx
interface TooltipData {
  name: string; // Tooltip title
  icon: string; // Emoji or icon
  color: string; // Tailwind color class
  description: string; // Main description
  effects: string[]; // List of effects
  trigger?: string; // Optional trigger condition
  burstEffect?: string; // Optional burst effect
  synergy?: string; // Optional synergy info
  customContent?: React.ReactNode; // Optional custom JSX content
}
```

## Benefits

1. **Organized Structure**: Clear separation of concerns with subfolders
2. **Reusable Components**: Base tooltip can be used for any effect type
3. **Type Safety**: Full TypeScript support with proper interfaces
4. **Extensible**: Easy to add new tooltip types
5. **Consistent Styling**: All tooltips follow the same design pattern
6. **Automatic Detection**: Smart pattern matching for effect text
7. **Character-Specific**: Support for unique character tooltips
8. **Performance**: Efficient rendering with proper key management
