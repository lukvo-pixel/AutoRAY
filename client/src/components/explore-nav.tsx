import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Wrench, Search, ShoppingCart, ChevronDown } from "lucide-react";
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
    color: "text-blue-400",
  },
  {
    label: "Parts Finder",
    href: "/explore/parts",
    icon: Search,
    testId: "link-explore-parts-finder",
    color: "text-purple-400",
  },
  {
    label: "Car Finder",
    href: "/explore/cars",
    icon: ShoppingCart,
    testId: "link-explore-car-finder",
    color: "text-cyan-400",
  },
];

export function ExploreNav() {
  const [location] = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const isExploreActive = exploreItems.some((item) =>
    location.startsWith(item.href)
  );

  // Desktop layout - show all buttons
  return (
    <>
      {/* Desktop: Centered pill buttons */}
      <div className="hidden md:flex items-center justify-center gap-2 flex-1">
        {exploreItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = location.startsWith(item.href);
          return (
            <Link key={item.href} href={item.href}>
              <Button
                variant="ghost"
                size="sm"
                className={`rounded-full px-4 py-2 gap-2 transition-all duration-300 ${
                  isActive
                    ? "bg-gradient-to-r from-blue-500/30 to-purple-500/30 border border-blue-400/50 shadow-lg shadow-blue-500/20 text-blue-200"
                    : "hover-elevate text-muted-foreground hover:text-foreground"
                }`}
                data-testid={item.testId}
              >
                <IconComponent className="h-4 w-4" />
                <span className="text-xs font-medium">{item.label}</span>
              </Button>
            </Link>
          );
        })}
      </div>

      {/* Mobile: Dropdown menu */}
      <div className="md:hidden flex items-center">
        <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className={`rounded-full px-3 py-2 gap-1 transition-all duration-300 ${
                isExploreActive
                  ? "bg-gradient-to-r from-blue-500/30 to-purple-500/30 border border-blue-400/50"
                  : "hover-elevate"
              }`}
            >
              <span className="text-xs font-medium">Explore</span>
              <ChevronDown className="h-3 w-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="center" className="w-48">
            {exploreItems.map((item) => {
              const IconComponent = item.icon;
              return (
                <DropdownMenuItem key={item.href} asChild>
                  <Link href={item.href}>
                    <IconComponent className={`h-4 w-4 mr-2 ${item.color}`} />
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
