"use client";

import { useState } from "react";

interface TremorTooltipProps {
  children: React.ReactNode;
  className?: string;
}

export default function TremorTooltip({
  children,
  className = "",
}: TremorTooltipProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <span className="relative inline-block">
      <span
        className={`cursor-help text-blue-400 hover:text-blue-300 transition-colors ${className}`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        🔥 {children}
      </span>

      {isHovered && (
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 z-50">
          <div className="bg-gray-800 border border-ripe-lemon rounded-lg p-3 shadow-lg max-w-xs">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">🔥</span>
              <span className="text-ripe-lemon font-bold text-sm">Tremor</span>
            </div>
            <div className="text-xs text-gray-300 space-y-1">
              <p>
                <strong>Effect:</strong> A status effect that builds up on
                enemies.
              </p>
              <p>
                <strong>Trigger:</strong> When Tremor Count reaches 6+, triggers
                Tremor Burst.
              </p>
              <p>
                <strong>Burst Effect:</strong> Deals damage and reduces target's
                Tremor Count by 1.
              </p>
              <p>
                <strong>Synergy:</strong> Works with Tremor-based skills and
                passives.
              </p>
            </div>
            {/* Arrow pointing down */}
            <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-ripe-lemon"></div>
          </div>
        </div>
      )}
    </span>
  );
}
