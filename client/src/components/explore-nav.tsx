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
      {/* Desktop: Centered premium pill buttons */}
      <div className="hidden md:flex items-center justify-center gap-3 flex-1 px-8">
        {exploreItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = location.startsWith(item.href);
          
          return (
            <Link key={item.href} href={item.href}>
              <Button
                variant="ghost"
                className={`relative rounded-full px-6 py-3 gap-2.5 transition-all duration-250 font-medium text-sm
                  border border-white/12 backdrop-blur-xl
                  ${
                    isActive
                      ? `bg-gradient-to-r ${item.color} bg-opacity-15 text-white/95
                         shadow-lg ${item.glowColor} shadow-2xl
                         hover:shadow-xl hover:${item.glowColor}
                         before:absolute before:inset-0 before:rounded-full before:bg-gradient-to-r before:${item.color} 
                         before:opacity-0 before:transition-opacity before:duration-250 before:-z-10 before:blur-lg`
                      : `bg-white/8 text-white/70 hover:text-white/95
                         hover:bg-white/12 hover:shadow-lg hover:shadow-blue-500/20
                         hover:before:absolute hover:before:inset-0 hover:before:rounded-full hover:before:bg-gradient-to-r 
                         hover:before:from-blue-400/30 hover:before:to-purple-500/30 hover:before:opacity-100 
                         hover:before:transition-opacity hover:before:duration-250 hover:before:-z-10 hover:before:blur-lg`
                  }
                  group`}
                data-testid={item.testId}
              >
                <IconComponent className={`h-5 w-5 transition-all duration-250 ${
                  isActive 
                    ? 'text-white/95 drop-shadow-lg' 
                    : 'text-white/60 group-hover:text-white/90 group-hover:drop-shadow-md'
                }`} />
                <span className="tracking-tight">{item.label}</span>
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
