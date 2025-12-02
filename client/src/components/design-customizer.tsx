import { Palette, ChevronDown } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

interface BorderStyle {
  name: string;
  value: string;
  css: string;
}

const BORDER_STYLES: BorderStyle[] = [
  { name: "Smooth", value: "smooth", css: "rounded-lg" },
  { name: "Minimal", value: "minimal", css: "rounded-sm" },
  { name: "Bold", value: "bold", css: "rounded-2xl" },
  { name: "Sharp", value: "sharp", css: "rounded-none" },
];

export function DesignCustomizer() {
  const [isOpen, setIsOpen] = useState(false);
  const [borderStyle, setBorderStyle] = useState("smooth");

  const handleBorderChange = (value: string) => {
    setBorderStyle(value);
    document.documentElement.style.setProperty("--border-style", value);
    localStorage.setItem("design-border-style", value);
  };

  return (
    <div className="relative">
      <Button
        size="icon"
        variant="ghost"
        className="navbar-icon h-9 w-9 hover:bg-accent/20"
        onClick={() => setIsOpen(!isOpen)}
        title="Design Customizer"
      >
        <Palette className="h-5 w-5 text-accent" />
      </Button>

      {isOpen && (
        <div className="absolute right-0 top-12 w-56 bg-background/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-xl p-4 z-50">
          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold text-accent mb-2 uppercase tracking-wider">Border Style</p>
              <div className="grid grid-cols-2 gap-2">
                {BORDER_STYLES.map((style) => (
                  <button
                    key={style.value}
                    onClick={() => handleBorderChange(style.value)}
                    className={`text-xs py-2 px-3 rounded-lg transition-all ${
                      borderStyle === style.value
                        ? "bg-accent/30 border border-accent/60 text-white"
                        : "bg-white/5 border border-white/10 text-white/70 hover:bg-white/10"
                    }`}
                  >
                    {style.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-white/10 pt-3">
              <p className="text-xs font-semibold text-accent mb-2 uppercase tracking-wider">Theme</p>
              <p className="text-xs text-white/50">Use color circles above to change accent</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
