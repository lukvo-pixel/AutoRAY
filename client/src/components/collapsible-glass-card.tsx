import { useState } from "react";
import { ChevronDown } from "lucide-react";

interface CollapsibleGlassCardProps {
  title: string;
  icon?: React.ReactNode;
  defaultOpen?: boolean;
  children: React.ReactNode;
  testId?: string;
}

export function CollapsibleGlassCard({
  title,
  icon,
  defaultOpen = true,
  children,
  testId,
}: CollapsibleGlassCardProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div
      data-testid={testId}
      className="bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl shadow-[0_0_30px_rgba(0,255,255,0.06)] p-6 transition-all duration-300"
    >
      {/* Header */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between gap-3 hover:opacity-80 transition-opacity"
      >
        <div className="flex items-center gap-3 min-w-0">
          {icon && <div className="flex-shrink-0">{icon}</div>}
          <h3 className="text-base font-semibold text-white truncate">{title}</h3>
        </div>
        <ChevronDown
          className={`h-5 w-5 text-white/50 flex-shrink-0 transition-transform duration-300 ${
            isOpen ? "rotate-0" : "-rotate-90"
          }`}
        />
      </button>

      {/* Content */}
      <div
        className={`overflow-hidden transition-all duration-300 ${
          isOpen ? "max-h-[2000px] mt-4" : "max-h-0"
        }`}
      >
        <div className="pt-4 border-t border-white/10">
          {children}
        </div>
      </div>
    </div>
  );
}
