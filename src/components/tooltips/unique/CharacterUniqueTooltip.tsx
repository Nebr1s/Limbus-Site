"use client";

import BaseTooltip, { TooltipData } from "../BaseTooltip";

interface CharacterUniqueTooltipProps {
  children: React.ReactNode;
  characterName: string;
  tooltipData: TooltipData;
  className?: string;
}

export default function CharacterUniqueTooltip({
  children,
  characterName,
  tooltipData,
  className = "",
}: CharacterUniqueTooltipProps) {
  const uniqueData: TooltipData = {
    ...tooltipData,
    name: `${characterName} - ${tooltipData.name}`,
    customContent: (
      <div className="mt-2 pt-2 border-t border-gray-600">
        <p className="text-xs text-gray-400 italic">
          Unique to {characterName}
        </p>
      </div>
    ),
  };

  return (
    <BaseTooltip
      tooltipData={uniqueData}
      className={`text-purple-400 hover:text-purple-300 ${className}`}
    >
      {children}
    </BaseTooltip>
  );
}
