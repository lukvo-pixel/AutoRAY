import { useEffect, useRef, useState } from "react";

interface SystemHealthTooltipProps {
  systemName: string;
  healthPercent: number;
  confidence: string;
  topFactors: string[];
  children: React.ReactNode;
}

export function SystemHealthTooltip({
  systemName,
  healthPercent,
  confidence,
  topFactors,
  children,
}: SystemHealthTooltipProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  const triggerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  const handleMouseEnter = () => setIsOpen(true);
  const handleMouseLeave = () => setIsOpen(false);

  const handleTouchStart = (e: React.TouchEvent) => {
    e.preventDefault();
    setIsOpen(!isOpen);
  };

  useEffect(() => {
    if (!isOpen || !triggerRef.current) return;

    // Position tooltip above the trigger
    const triggerRect = triggerRef.current.getBoundingClientRect();
    setPosition({
      top: triggerRect.top - 10,
      left: triggerRect.left + triggerRect.width / 2,
    });
  }, [isOpen]);

  // Close tooltip on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
      return () => document.removeEventListener("keydown", handleEscape);
    }
  }, [isOpen]);

  const confidenceLabel =
    confidence === "high" ? "High" : confidence === "medium" ? "Medium" : confidence === "low" ? "Low" : "Unknown";

  const hasTopFactors = Array.isArray(topFactors) && topFactors.length > 0;

  return (
    <>
      <div
        ref={triggerRef}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onTouchStart={handleTouchStart}
        className="cursor-help"
      >
        {children}
      </div>

      {isOpen && (
        <div
          ref={tooltipRef}
          className="fixed z-50 max-w-xs animate-in fade-in duration-150"
          style={{
            top: `${position.top}px`,
            left: `${position.left}px`,
            transform: "translate(-50%, -100%)",
          }}
        >
          {/* Tooltip arrow */}
          <div
            className="absolute -bottom-1.5 left-1/2 transform -translate-x-1/2 w-3 h-3 border border-cyan-400/50 rotate-45 animate-in fade-in duration-150"
            style={{
              background: "rgba(15, 16, 21, 0.85)",
            }}
          />

          {/* Tooltip content */}
          <div
            className="rounded-xl p-3 border border-cyan-400/50 space-y-2 shadow-2xl backdrop-blur-xl animate-in fade-in duration-150"
            style={{
              background: "rgba(15, 16, 21, 0.85)",
            }}
          >
            <p className="text-sm font-semibold text-white">
              Why is your {systemName.toLowerCase()} at {healthPercent}%?
            </p>

            {hasTopFactors ? (
              <ul className="space-y-1">
                {topFactors.map((factor, idx) => (
                  <li
                    key={idx}
                    className="text-xs text-cyan-100/90 flex gap-2 items-start"
                  >
                    <span className="text-cyan-400 flex-shrink-0 mt-0.5">•</span>
                    <span>{factor}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-cyan-100/70 italic">No diagnostic factors available.</p>
            )}

            <div className="pt-1 flex items-center gap-2 border-t border-cyan-400/20">
              <span className="text-xs text-cyan-100/70">Confidence:</span>
              <span className="text-xs font-medium text-cyan-300">
                {confidenceLabel}
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
