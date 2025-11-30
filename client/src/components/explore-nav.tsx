import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Wrench, Search, Car, ChevronDown } from "lucide-react";
import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const exploreItems = [
  {
    label: "Find Mechanics",
    href: "/explore/mechanics",
    icon: Wrench,
    testId: "link-explore-find-mechanics",
    color: "from-blue-400 to-blue-500",
    glowColor: "shadow-blue-500/40",
  },
  {
    label: "Parts Finder",
    href: "/explore/parts",
    icon: Search,
    testId: "link-explore-parts-finder",
    color: "from-purple-400 to-purple-500",
    glowColor: "shadow-purple-500/40",
  },
  {
    label: "Car Finder",
    href: "/explore/cars",
    icon: Car,
    testId: "link-explore-car-finder",
    color: "from-cyan-400 to-cyan-500",
    glowColor: "shadow-cyan-500/40",
  },
];

export function ExploreNav() {
  const [location] = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const isExploreActive = exploreItems.some((item) =>
    location.startsWith(item.href)
  );

  return (
    <>
      {/* Desktop: Centered neon glass buttons matching SmartToolsBar */}
      <div className="hidden md:flex items-center justify-center gap-2 flex-1 px-8">
        {exploreItems.map((item) => {
          const IconComponent = item.icon;
          
          return (
            <Link key={item.href} href={item.href}>
              <Button
                variant="ghost"
                className="relative rounded-lg overflow-hidden group transition-all duration-200 bg-white hover:bg-gray-50"
                style={{
                  border: "1px solid #D1D5DB",
                  color: "#111827",
                  padding: "10px 18px",
                }}
                onMouseEnter={(e) => {
                  const el = e.currentTarget;
                  el.style.background = "#F3F4F6";
                  el.style.boxShadow = "0 2px 6px rgba(0, 0, 0, 0.05)";
                  el.style.transform = "scale(1.03)";
                }}
                onMouseLeave={(e) => {
                  const el = e.currentTarget;
                  el.style.background = "#FFFFFF";
                  el.style.boxShadow = "none";
                  el.style.transform = "scale(1)";
                }}
                data-testid={item.testId}
              >
                {/* Button content */}
                <div className="relative flex items-center gap-2 h-full">
                  <IconComponent className="h-4 w-4 text-blue-500 group-hover:text-blue-600 transition-colors duration-200" />
                  <span
                    className="font-semibold leading-tight tracking-tight whitespace-nowrap transition-all duration-200"
                    style={{
                      fontSize: "14px",
                      fontWeight: 600,
                      color: "#111827",
                    }}
                  >
                    {item.label}
                  </span>
                </div>
              </Button>
            </Link>
          );
        })}
      </div>

      {/* Mobile: Premium dropdown */}
      <div className="md:hidden flex items-center px-4">
        <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className={`rounded-full px-5 py-2.5 gap-1.5 transition-all duration-250 font-medium text-sm
                border border-white/12 backdrop-blur-xl
                ${
                  isExploreActive
                    ? "bg-gradient-to-r from-blue-400 to-purple-500 bg-opacity-15 text-white/95 shadow-lg shadow-blue-500/20"
                    : "bg-white/8 text-white/70 hover:text-white/95 hover:bg-white/12"
                }`}
            >
              <span>Explore</span>
              <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${
                dropdownOpen ? "rotate-180" : ""
              }`} />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="center" className="w-56 backdrop-blur-xl bg-black/80 border-white/12">
            {exploreItems.map((item) => {
              const IconComponent = item.icon;
              const isActive = location.startsWith(item.href);
              
              return (
                <DropdownMenuItem 
                  key={item.href} 
                  asChild
                  className={`cursor-pointer transition-colors duration-200 ${
                    isActive 
                      ? "bg-white/15 text-white" 
                      : "hover:bg-white/10"
                  }`}
                >
                  <Link href={item.href}>
                    <IconComponent className={`h-4 w-4 mr-3 bg-gradient-to-b ${item.color} bg-clip-text text-transparent`} />
                    <span>{item.label}</span>
                  </Link>
                </DropdownMenuItem>
              );
            })}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </>
  );
}
