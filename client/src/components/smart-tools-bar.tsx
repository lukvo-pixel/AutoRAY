import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Wrench, Cog, Search } from "lucide-react";

const toolsItems = [
  {
    id: "mechanics",
    label: "Find Mechanics",
    href: "/explore/mechanics",
    icon: Wrench,
    badge: "4 nearby",
    testId: "button-smart-find-mechanics",
  },
  {
    id: "parts",
    label: "Parts Finder",
    href: "/explore/parts",
    icon: Cog,
    badge: "Compare prices",
    testId: "button-smart-parts-finder",
  },
  {
    id: "cars",
    label: "Car Finder",
    href: "/explore/cars",
    icon: Search,
    badge: "AI search",
    testId: "button-smart-car-finder",
  },
];

export function SmartToolsBar() {
  return (
    <div className="w-full">
      {/* Smart Tools Bar - Segmented Design with EvoSync AI Theme */}
      <div 
        className="relative p-0.5 rounded-2xl overflow-hidden"
        style={{
          background: "linear-gradient(135deg, #4D7CFF 0%, #8A2BE2 100%)",
          boxShadow: "0 0 30px rgba(77, 124, 255, 0.3), inset 0 0 20px rgba(138, 43, 226, 0.1)",
        }}
      >
        <div className="flex items-center gap-1 p-2 rounded-2xl backdrop-blur-xl" style={{ background: "rgba(10, 15, 31, 0.95)" }}>
          {toolsItems.map((tool, idx) => {
            const IconComponent = tool.icon;
            return (
              <Link key={tool.id} href={tool.href}>
                <Button
                  variant="ghost"
                  className="relative flex-1 min-h-12 rounded-xl overflow-hidden group transition-all duration-200"
                  style={{
                    background: "rgba(20, 25, 45, 0.6)",
                    border: "1px solid rgba(77, 124, 255, 0.3)",
                    color: "rgba(255, 255, 255, 0.9)",
                    padding: "12px 16px",
                  }}
                  onMouseEnter={(e) => {
                    const el = e.currentTarget;
                    el.style.background = "rgba(30, 40, 70, 0.8)";
                    el.style.boxShadow = "0 0 20px rgba(77, 124, 255, 0.4), inset 0 0 10px rgba(77, 124, 255, 0.1)";
                    el.style.transform = "scale(1.03)";
                  }}
                  onMouseLeave={(e) => {
                    const el = e.currentTarget;
                    el.style.background = "rgba(20, 25, 45, 0.6)";
                    el.style.boxShadow = "none";
                    el.style.transform = "scale(1)";
                  }}
                  data-testid={tool.testId}
                >
                  {/* Glow effect background */}
                  <div 
                    className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-50 transition-opacity duration-200 pointer-events-none"
                    style={{
                      background: "radial-gradient(circle, rgba(77, 124, 255, 0.2) 0%, transparent 70%)",
                    }}
                  />

                  {/* Content */}
                  <div className="relative flex flex-col items-center gap-1 w-full">
                    <IconComponent className="h-4 w-4 text-cyan-400 group-hover:text-cyan-300 transition-colors duration-200" />
                    <span className="text-xs font-semibold leading-tight tracking-tight whitespace-nowrap">
                      {tool.label}
                    </span>
                    {tool.badge && (
                      <span 
                        className="text-xs px-1.5 py-0.5 rounded-full font-medium leading-tight"
                        style={{
                          background: "rgba(77, 124, 255, 0.2)",
                          border: "1px solid rgba(77, 124, 255, 0.4)",
                          color: "#7dd3fc",
                        }}
                      >
                        {tool.badge}
                      </span>
                    )}
                  </div>
                </Button>
              </Link>
            );
          })}
        </div>
      </div>

      <style>{`
        @keyframes softGlow {
          0%, 100% {
            box-shadow: 0 0 20px rgba(77, 124, 255, 0.3);
          }
          50% {
            box-shadow: 0 0 30px rgba(77, 124, 255, 0.5);
          }
        }
      `}</style>
    </div>
  );
}
