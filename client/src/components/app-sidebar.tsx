import { useState, useRef, useEffect } from "react";
import { Car, LayoutDashboard, Wrench, History, Settings, LogOut, Sparkles, Search, Box, Bot, ShoppingCart, CreditCard, User, Globe, Video, BookOpen, Calendar, Film, Users, ChevronDown, ChevronRight, Brain, Zap, Store } from "lucide-react";
import { FiFilm, FiUser, FiUsers } from "react-icons/fi";
import { Link, useLocation } from "wouter";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarFooter,
  SidebarHeader,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { Separator } from "@/components/ui/separator";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Logo } from "@/components/logo";
import { useTranslation } from "react-i18next";

const menuItems = [
  {
    translationKey: "navigation.dashboard",
    url: "/",
    icon: LayoutDashboard,
    testId: "link-dashboard",
    category: "Main",
  },
  {
    translationKey: "navigation.aiAssistant",
    url: "/ai-assistant",
    icon: Sparkles,
    testId: "link-ai-assistant",
    category: "Main",
  },
  {
    translationKey: "navigation.vehicles",
    url: "/vehicles",
    icon: Car,
    testId: "link-vehicles",
    category: "Main",
  },
  {
    translationKey: "navigation.profile",
    url: "/profile",
    icon: User,
    testId: "link-profile",
    category: "Main",
  },
  {
    translationKey: "navigation.maintenancePlan",
    url: "/maintenance",
    icon: Calendar,
    testId: "link-maintenance-plan",
    category: "Maintenance",
  },
  {
    translationKey: "navigation.addMaintenance",
    url: "/maintenance/new",
    icon: Wrench,
    testId: "link-add-maintenance",
    category: "Maintenance",
  },
  {
    translationKey: "navigation.history",
    url: "/history",
    icon: History,
    testId: "link-history",
    category: "Maintenance",
  },
  {
    translationKey: "navigation.partsEncyclopedia",
    url: "/parts-encyclopedia",
    icon: BookOpen,
    testId: "link-parts-encyclopedia",
    category: "Tools",
  },
  {
    translationKey: "navigation.hologram",
    url: "/car-hologram",
    icon: Box,
    testId: "link-car-hologram",
    category: "Tools",
  },
  {
    translationKey: "navigation.payment",
    url: "/payment",
    icon: CreditCard,
    testId: "link-payment",
    category: "Payment",
  },
];

export function AppSidebar() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [location] = useLocation();
  const [vizoOpen, setVizoOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [mechanicOpen, setMechanicOpen] = useState(false);
  const exploreDropdownRef = useRef<HTMLDivElement>(null);
  const toolsDropdownRef = useRef<HTMLDivElement>(null);
  const mechanicDropdownRef = useRef<HTMLDivElement>(null);

  // Auto-scroll Explore dropdown into view when expanded
  useEffect(() => {
    if (exploreOpen && exploreDropdownRef.current) {
      setTimeout(() => {
        exploreDropdownRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 50);
    }
  }, [exploreOpen]);

  // Auto-scroll Tools dropdown into view when expanded
  useEffect(() => {
    if (toolsOpen && toolsDropdownRef.current) {
      setTimeout(() => {
        toolsDropdownRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 50);
    }
  }, [toolsOpen]);

  // Auto-scroll Mechanic dropdown into view when expanded
  useEffect(() => {
    if (mechanicOpen && mechanicDropdownRef.current) {
      setTimeout(() => {
        mechanicDropdownRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 50);
    }
  }, [mechanicOpen]);

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  const mainItems = menuItems.filter(item => item.category === "Main");
  const maintenanceItems = menuItems.filter(item => item.category === "Maintenance");
  const toolsItems = menuItems.filter(item => item.category === "Tools");
  const paymentItem = menuItems.find(item => item.category === "Payment");
  
  // Check if user is a mechanic (placeholder logic - would check against user.isMechanic or similar)
  const isMechanic = user?.role === "mechanic" || false;

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="px-4 py-3 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-purple-500/5 to-transparent" />
          <div className="relative flex items-center gap-3">
            <div className="relative">
              <Logo size={48} className="text-primary" />
              <div className="absolute -bottom-1 -right-1 h-4 w-4 bg-primary rounded-full animate-pulse" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
                AutoRAY
              </h1>
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <Bot className="h-3 w-3 text-purple-500" />
                {t('sidebar.subtitle')}
              </p>
            </div>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent>
        {/* Main Navigation */}
        <SidebarGroup className="py-2">
          <SidebarGroupLabel className="flex items-center gap-2">
            <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
            {t('sidebar.main')}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainItems.map((item) => (
                <SidebarMenuItem key={item.translationKey}>
                  <SidebarMenuButton asChild>
                    <Link href={item.url} data-testid={item.testId}>
                      <item.icon className="h-4 w-4" />
                      <span>{t(item.translationKey)}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>

            {/* Vizo Clips Collapsible Section */}
            <Collapsible open={vizoOpen} onOpenChange={setVizoOpen} className="mt-2">
              <CollapsibleTrigger asChild>
                <Button
                  variant="ghost"
                  className="w-full justify-between px-2 py-1.5 h-auto hover-elevate"
                  data-testid="button-vizo-collapse"
                >
                  <span className="font-semibold tracking-wide text-sm bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                    Vizo Clips
                  </span>
                  <ChevronDown 
                    className={`h-4 w-4 text-muted-foreground transition-transform duration-300 ${
                      vizoOpen ? "" : "-rotate-90"
                    }`} 
                  />
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="transition-all duration-300 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0">
                <div className="pl-3 mt-1 space-y-1">
                  {/* Feed */}
                  <Button
                    variant="ghost"
                    className="w-full justify-start gap-3 px-3 py-2 h-auto text-sm text-muted-foreground hover:text-foreground hover-elevate transition-all duration-200"
                    asChild
                  >
                    <Link href="/vizo" data-testid="link-vizo-feed">
                      <FiFilm className="h-4 w-4 text-blue-400" />
                      <span>Feed</span>
                    </Link>
                  </Button>
                  
                  {/* My Vizo */}
                  <Button
                    variant="ghost"
                    className="w-full justify-start gap-3 px-3 py-2 h-auto text-sm text-muted-foreground hover:text-foreground hover-elevate transition-all duration-200"
                    asChild
                  >
                    <Link href="/my-vizo" data-testid="link-my-vizo">
                      <FiUser className="h-4 w-4 text-purple-400" />
                      <span>{t('navigation.myVizo')}</span>
                    </Link>
                  </Button>
                  
                  {/* Network */}
                  <Button
                    variant="ghost"
                    className="w-full justify-start gap-3 px-3 py-2 h-auto text-sm text-muted-foreground hover:text-foreground hover-elevate transition-all duration-200"
                    asChild
                  >
                    <Link href="/network" data-testid="link-network">
                      <FiUsers className="h-4 w-4 text-pink-400" />
                      <span>{t('navigation.network')}</span>
                    </Link>
                  </Button>
                </div>
              </CollapsibleContent>
            </Collapsible>
          </SidebarGroupContent>
        </SidebarGroup>

        <Separator />

        {/* Maintenance Section with AI indicator */}
        <SidebarGroup className="py-2">
          <SidebarGroupLabel className="flex items-center gap-2">
            <div className="h-1.5 w-1.5 rounded-full bg-accent animate-pulse" />
            {t('sidebar.maintenance')}
            <Badge variant="outline" className="ml-auto border-purple-500/30 text-purple-500 text-[10px] px-1 py-0">
              <Bot className="h-2.5 w-2.5 mr-0.5" />
              AI
            </Badge>
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {maintenanceItems.map((item) => (
                <SidebarMenuItem key={item.translationKey}>
                  <SidebarMenuButton asChild>
                    <Link href={item.url} data-testid={item.testId}>
                      <item.icon className="h-4 w-4" />
                      <span>{t(item.translationKey)}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <Separator />

        {/* Explore Section - Collapsible Dropdown (now first before Tools) */}
        <SidebarGroup className="py-1.5">
          <SidebarGroupContent>
            <Collapsible open={exploreOpen} onOpenChange={setExploreOpen} className="mt-1">
              <CollapsibleTrigger asChild>
                <Button
                  variant="ghost"
                  className="w-full justify-between px-2 py-1.5 h-auto hover-elevate"
                  data-testid="button-explore-collapse"
                >
                  <span className="font-semibold tracking-wide text-sm bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                    Explore
                  </span>
                  <ChevronDown 
                    className={`h-4 w-4 text-muted-foreground transition-transform duration-300 ${
                      exploreOpen ? "" : "-rotate-90"
                    }`} 
                  />
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="transition-all duration-300 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0">
                <div 
                  ref={exploreDropdownRef}
                  className="pl-3 mt-1 space-y-1"
                >
                  {/* Find Mechanics */}
                  <Button
                    variant="ghost"
                    className="w-full justify-start gap-3 px-3 py-2 h-auto text-sm text-muted-foreground hover:text-foreground hover-elevate transition-all duration-200"
                    asChild
                  >
                    <Link href="/explore/mechanics" data-testid="link-explore-find-mechanics">
                      <Wrench className="h-4 w-4 text-blue-400" />
                      <span>Find Mechanics</span>
                    </Link>
                  </Button>

                  {/* Parts Finder */}
                  <Button
                    variant="ghost"
                    className="w-full justify-start gap-3 px-3 py-2 h-auto text-sm text-muted-foreground hover:text-foreground hover-elevate transition-all duration-200"
                    asChild
                  >
                    <Link href="/explore/parts" data-testid="link-explore-parts-finder">
                      <Search className="h-4 w-4 text-purple-400" />
                      <span>Parts Finder</span>
                    </Link>
                  </Button>

                  {/* Car Finder */}
                  <Button
                    variant="ghost"
                    className="w-full justify-start gap-3 px-3 py-2 h-auto text-sm text-muted-foreground hover:text-foreground hover-elevate transition-all duration-200"
                    asChild
                  >
                    <Link href="/explore/cars" data-testid="link-explore-car-finder">
                      <ShoppingCart className="h-4 w-4 text-cyan-400" />
                      <span>Car Finder</span>
                    </Link>
                  </Button>
                </div>
              </CollapsibleContent>
            </Collapsible>
          </SidebarGroupContent>
        </SidebarGroup>

        <Separator />

        {/* Tools Section - Collapsible Dropdown */}
        <SidebarGroup className="py-1.5">
          <SidebarGroupContent>
            <Collapsible open={toolsOpen} onOpenChange={setToolsOpen} className="mt-1">
              <CollapsibleTrigger asChild>
                <Button
                  variant="ghost"
                  className="w-full justify-between px-2 py-1.5 h-auto hover-elevate"
                  data-testid="button-tools-collapse"
                >
                  <span className="font-semibold tracking-wide text-sm bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                    {t('sidebar.tools')}
                  </span>
                  <ChevronDown 
                    className={`h-4 w-4 text-muted-foreground transition-transform duration-300 ${
                      toolsOpen ? "" : "-rotate-90"
                    }`} 
                  />
                </Button>
              </CollapsibleTrigger>
              <CollapsibleContent className="transition-all duration-300 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0">
                <div 
                  ref={toolsDropdownRef}
                  className="pl-3 mt-1 space-y-1"
                >
                  {toolsItems.map((item) => (
                    <Button
                      key={item.translationKey}
                      variant="ghost"
                      className="w-full justify-start gap-3 px-3 py-2 h-auto text-sm text-muted-foreground hover:text-foreground hover-elevate transition-all duration-200"
                      asChild
                    >
                      <Link href={item.url} data-testid={item.testId}>
                        <item.icon className="h-4 w-4" />
                        <span>{t(item.translationKey)}</span>
                      </Link>
                    </Button>
                  ))}
                </div>
              </CollapsibleContent>
            </Collapsible>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Mechanic Panel Section - Only shows for mechanics */}
        {isMechanic && (
          <>
            <Separator />
            <SidebarGroup className="py-1.5">
              <SidebarGroupContent>
                <Collapsible open={mechanicOpen} onOpenChange={setMechanicOpen} className="mt-1">
                  <CollapsibleTrigger asChild>
                    <Button
                      variant="ghost"
                      className="w-full justify-between px-2 py-1.5 h-auto no-hover-mechanic-placeholder"
                      data-testid="button-mechanic-collapse"
                    >
                      <span className="font-semibold tracking-wide text-sm bg-gradient-to-r from-orange-400 to-red-400 bg-clip-text text-transparent">
                        Mechanic Panel
                      </span>
                      <ChevronDown 
                        className={`h-4 w-4 text-muted-foreground transition-transform duration-300 ${
                          mechanicOpen ? "" : "-rotate-90"
                        }`} 
                      />
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="transition-all duration-300 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0">
                    <div 
                      ref={mechanicDropdownRef}
                      className="pl-3 mt-1 space-y-1"
                    >
                      {/* My Shop */}
                      <Button
                        variant="ghost"
                        className="w-full justify-start gap-3 px-3 py-2 h-auto text-sm text-muted-foreground hover:text-foreground hover-elevate transition-all duration-200"
                        asChild
                      >
                        <Link href="/mechanic" data-testid="link-mechanic-shop">
                          <Store className="h-4 w-4 text-orange-400" />
                          <span>My Shop</span>
                        </Link>
                      </Button>

                      {/* My Listings */}
                      <Button
                        variant="ghost"
                        className="w-full justify-start gap-3 px-3 py-2 h-auto text-sm text-muted-foreground hover:text-foreground hover-elevate transition-all duration-200"
                        asChild
                      >
                        <Link href="/mechanic/listings" data-testid="link-mechanic-listings">
                          <BookOpen className="h-4 w-4 text-amber-400" />
                          <span>My Listings</span>
                        </Link>
                      </Button>

                      {/* Services & Pricing */}
                      <Button
                        variant="ghost"
                        className="w-full justify-start gap-3 px-3 py-2 h-auto text-sm text-muted-foreground hover:text-foreground hover-elevate transition-all duration-200"
                        asChild
                      >
                        <Link href="/mechanic/services" data-testid="link-mechanic-services">
                          <Wrench className="h-4 w-4 text-red-400" />
                          <span>Services & Pricing</span>
                        </Link>
                      </Button>

                      {/* Reviews */}
                      <Button
                        variant="ghost"
                        className="w-full justify-start gap-3 px-3 py-2 h-auto text-sm text-muted-foreground hover:text-foreground hover-elevate transition-all duration-200"
                        asChild
                      >
                        <Link href="/mechanic/reviews" data-testid="link-mechanic-reviews">
                          <Globe className="h-4 w-4 text-yellow-400" />
                          <span>Reviews</span>
                        </Link>
                      </Button>

                      {/* Business Settings */}
                      <Button
                        variant="ghost"
                        className="w-full justify-start gap-3 px-3 py-2 h-auto text-sm text-muted-foreground hover:text-foreground hover-elevate transition-all duration-200"
                        asChild
                      >
                        <Link href="/mechanic/settings" data-testid="link-mechanic-settings">
                          <Settings className="h-4 w-4 text-rose-400" />
                          <span>Business Settings</span>
                        </Link>
                      </Button>
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              </SidebarGroupContent>
            </SidebarGroup>
          </>
        )}

        {/* Show "Become a Mechanic" button if not a mechanic */}
        {!isMechanic && (
          <>
            <Separator />
            <SidebarGroup className="py-2">
              <SidebarGroupContent>
                <Button
                  asChild
                  className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
                  data-testid="button-become-mechanic"
                >
                  <Link href="/explore/mechanics/create">
                    <Wrench className="h-4 w-4 mr-2" />
                    Become a Mechanic
                  </Link>
                </Button>
              </SidebarGroupContent>
            </SidebarGroup>
          </>
        )}
      </SidebarContent>

      <SidebarFooter>
        {user && (
          <div className="px-2 py-4 space-y-3">
            <div className="flex items-center gap-3 p-3 rounded-lg bg-gradient-to-br from-primary/5 to-purple-500/5 border border-primary/10">
              <Avatar className="h-10 w-10 ring-2 ring-primary/20">
                <AvatarImage src={user.profileImageUrl || undefined} className="object-cover" />
                <AvatarFallback className="bg-primary/10 text-primary font-semibold">
                  {user.firstName?.charAt(0) || user.email?.charAt(0) || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1">
                  <p className="text-sm font-medium truncate" data-testid="text-user-name">
                    {user.firstName && user.lastName
                      ? `${user.firstName} ${user.lastName}`
                      : user.firstName || user.email}
                  </p>
                  {user.role === "founder" && (
                    <span className="text-sm" title="Founder">👑</span>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <Bot className="h-2.5 w-2.5 text-purple-500" />
                  <p className="text-[10px] text-muted-foreground truncate" data-testid="text-user-email">
                    {t('sidebar.evoSyncActive')}
                  </p>
                </div>
              </div>
            </div>
            {paymentItem && (
              <Button
                variant="outline"
                className="w-full hover-elevate"
                asChild
              >
                <Link href={paymentItem.url} data-testid={paymentItem.testId}>
                  <CreditCard className="h-4 w-4 mr-2" />
                  {t(paymentItem.translationKey)}
                </Link>
              </Button>
            )}
            <Button
              variant="outline"
              className="w-full hover-elevate"
              onClick={handleLogout}
              data-testid="button-logout"
            >
              <LogOut className="h-4 w-4 mr-2" />
              {t('common.logout')}
            </Button>
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
