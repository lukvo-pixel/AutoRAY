import { useState } from "react";
import { Search, ExternalLink, Wrench, Car, Settings, Package, ShoppingCart } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

interface Retailer {
  name: string;
  url: string;
  icon: LucideIcon;
}

const retailers: Retailer[] = [
  {
    name: "AutoZone",
    url: "https://www.autozone.com/searchresult?searchText=",
    icon: Wrench
  },
  {
    name: "O'Reilly Auto Parts",
    url: "https://www.oreillyauto.com/search?q=",
    icon: Car
  },
  {
    name: "RockAuto",
    url: "https://www.rockauto.com/en/catalog/",
    icon: Settings
  },
  {
    name: "Amazon Automotive",
    url: "https://www.amazon.com/s?k=",
    icon: Package
  },
  {
    name: "eBay Motors",
    url: "https://www.ebay.com/sch/i.html?_nkw=",
    icon: ShoppingCart
  }
];

export function PartsSearchHeader() {
  const [searchTerm, setSearchTerm] = useState("");

  const openRetailerSearch = (retailer: Retailer) => {
    if (searchTerm.trim()) {
      const query = encodeURIComponent(searchTerm.trim());
      window.open(`${retailer.url}${query}`, '_blank', 'noopener,noreferrer');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && searchTerm.trim()) {
      // Default to AutoZone on Enter
      openRetailerSearch(retailers[0]);
    }
  };

  return (
    <div className="flex items-center gap-2 max-w-md">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder="Search for car parts..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          onKeyPress={handleKeyPress}
          className="pl-9 pr-4"
          data-testid="input-parts-search"
        />
      </div>
      
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button 
            variant="default" 
            size="default"
            disabled={!searchTerm.trim()}
            data-testid="button-search-retailers"
            className="bg-primary/80 hover:bg-primary/90"
          >
            <Search className="h-4 w-4 mr-2" />
            Search
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuLabel>Search on Retailer</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {retailers.map((retailer) => {
            const IconComponent = retailer.icon;
            return (
              <DropdownMenuItem
                key={retailer.name}
                onClick={() => openRetailerSearch(retailer)}
                data-testid={`menuitem-${retailer.name.toLowerCase().replace(/['\s]/g, '-')}`}
                className="cursor-pointer"
              >
                <IconComponent className="h-4 w-4 mr-2 text-primary" />
                <span className="flex-1">{retailer.name}</span>
                <ExternalLink className="h-3 w-3 ml-2 text-muted-foreground" />
              </DropdownMenuItem>
            );
          })}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
