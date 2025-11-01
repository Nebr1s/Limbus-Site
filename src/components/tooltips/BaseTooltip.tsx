"use client";

import { useState } from "react";

export interface TooltipData {
  name: string;
  icon: string;
  color: string;
  description: string;
  effects: string[];
  trigger?: string;
  burstEffect?: string;
  synergy?: string;
  customContent?: React.ReactNode;
}

interface BaseTooltipProps {
  children: React.ReactNode;
  tooltipData: TooltipData;
  className?: string;
  position?: "top" | "bottom" | "left" | "right";
}

export default function BaseTooltip({
  children,
  tooltipData,
  className = "",
  position = "top",
}: BaseTooltipProps) {
  const [isHovered, setIsHovered] = useState(false);

  const getPositionClasses = () => {
    switch (position) {
      case "top":
        return "bottom-full left-1/2 transform -translate-x-1/2 mb-2";
      case "bottom":
        return "top-full left-1/2 transform -translate-x-1/2 mt-2";
      case "left":
        return "right-full top-1/2 transform -translate-y-1/2 mr-2";
      case "right":
        return "left-full top-1/2 transform -translate-y-1/2 ml-2";
      default:
        return "bottom-full left-1/2 transform -translate-x-1/2 mb-2";
    }
  };

  const getArrowClasses = () => {
    switch (position) {
      case "top":
        return "absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-ripe-lemon";
      case "bottom":
        return "absolute bottom-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-b-4 border-transparent border-b-ripe-lemon";
      case "left":
        return "absolute left-full top-1/2 transform -translate-y-1/2 w-0 h-0 border-t-4 border-b-4 border-l-4 border-transparent border-l-ripe-lemon";
      case "right":
        return "absolute right-full top-1/2 transform -translate-y-1/2 w-0 h-0 border-t-4 border-b-4 border-r-4 border-transparent border-r-ripe-lemon";
      default:
        return "absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-ripe-lemon";
    }
  };

  return (
    <span className="relative inline-block">
      <span
        className={`cursor-help transition-colors ${className}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {children}
      </span>

      {isHovered && (
        <div className={`absolute ${getPositionClasses()} z-50`}>
          <div className="bg-gray-800 border border-ripe-lemon rounded-lg p-3 shadow-lg max-w-xs">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">{tooltipData.icon}</span>
              <span className={`font-bold text-sm ${tooltipData.color}`}>
                {tooltipData.name}
              </span>
            </div>
            <div className="text-xs text-gray-300 space-y-1">
              <p>
                <strong>Effect:</strong> {tooltipData.description}
              </p>
              {tooltipData.trigger && (
                <p>
                  <strong>Trigger:</strong> {tooltipData.trigger}
                </p>
              )}
              {tooltipData.burstEffect && (
                <p>
                  <strong>Burst Effect:</strong> {tooltipData.burstEffect}
                </p>
              )}
              {tooltipData.synergy && (
                <p>
                  <strong>Synergy:</strong> {tooltipData.synergy}
                </p>
              )}
              {tooltipData.effects.map((effect, index) => (
                <p key={index}>
                  <strong>•</strong> {effect}
                </p>
              ))}
              {tooltipData.customContent}
            </div>
            {/* Arrow */}
            <div className={getArrowClasses()}></div>
          </div>
        </div>
      )}
    </span>
  );
}
