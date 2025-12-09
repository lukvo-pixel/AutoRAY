import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { AlertTriangle, Battery, Gauge, Droplets, Shield, Thermometer, Settings, Zap, AlertCircle } from "lucide-react";

const WARNING_LIGHT_OPTIONS = [
  { id: "check_engine", label: "Check Engine", icon: AlertTriangle },
  { id: "battery", label: "Battery", icon: Battery },
  { id: "tire_pressure", label: "Tire Pressure", icon: Gauge },
  { id: "oil", label: "Oil", icon: Droplets },
  { id: "abs", label: "ABS", icon: Shield },
  { id: "coolant", label: "Coolant Temp", icon: Thermometer },
  { id: "transmission", label: "Transmission", icon: Settings },
  { id: "airbag", label: "Airbag", icon: Zap },
  { id: "brake", label: "Brake", icon: AlertCircle },
];

interface WarningLightsChipSelectorProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export function WarningLightsChipSelector({ value, onChange, className }: WarningLightsChipSelectorProps) {
  const [selectedChips, setSelectedChips] = useState<string[]>([]);

  useEffect(() => {
    if (value) {
      const chips = value.split(",").map(s => s.trim().toLowerCase().replace(/\s+/g, "_")).filter(Boolean);
      setSelectedChips(chips);
    } else {
      setSelectedChips([]);
    }
  }, [value]);

  const toggleChip = (chipId: string) => {
    const newSelected = selectedChips.includes(chipId)
      ? selectedChips.filter(id => id !== chipId)
      : [...selectedChips, chipId];
    
    setSelectedChips(newSelected);
    
    const labelString = newSelected
      .map(id => WARNING_LIGHT_OPTIONS.find(opt => opt.id === id)?.label || id)
      .join(", ");
    onChange(labelString);
  };

  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {WARNING_LIGHT_OPTIONS.map((option) => {
        const Icon = option.icon;
        const isSelected = selectedChips.includes(option.id);
        
        return (
          <button
            key={option.id}
            type="button"
            onClick={() => toggleChip(option.id)}
            className={cn(
              "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200",
              "border focus:outline-none focus:ring-2 focus:ring-cyan-400/40 focus:ring-offset-1 focus:ring-offset-transparent",
              isSelected
                ? "bg-cyan-500/20 border-cyan-400/50 text-cyan-300 shadow-[0_0_12px_rgba(6,182,212,0.3)]"
                : "bg-white/5 border-white/10 text-white/60 hover:bg-white/10 hover:border-white/20 hover:text-white/80"
            )}
            data-testid={`chip-warning-light-${option.id}`}
          >
            <Icon className="h-3.5 w-3.5" />
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
