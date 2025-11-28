import { useState, useRef, useEffect } from "react";
import { Car, LayoutDashboard, Wrench, History, Settings, LogOut, Sparkles, Search, Box, Bot, ShoppingCart, CreditCard, User, Globe, Video, BookOpen, Calendar, Film, Users, ChevronDown, ChevronRight, Brain, Zap, Store, MessageCircle, BarChart3, DollarSign, Star, Gauge } from "lucide-react";
import { FiFilm, FiUser, FiUsers } from "react-icons/fi";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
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
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { Separator } from "@/components/ui/separator";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Logo } from "@/components/logo";
import { useTranslation } from "react-i18next";
import { useMechanicContext } from "@/contexts/mechanic-context";
import { SidebarUserCard } from "@/components/sidebar-user-card";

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
    translationKey: "navigation.messages",
    url: "/chat",
    icon: MessageCircle,
    testId: "link-messages",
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
  const [, navigate] = useLocation();
  
  const { hasShop, isLoading } = useMechanicContext();

  // Fetch unread message counts
  const { data: vizoUnread = 0 } = useQuery<number>({
    queryKey: ["/api/chat/unread/vizo"],
    refetchInterval: 5000,
  });

  const { data: mechanicUnread = 0 } = useQuery<number>({
    queryKey: ["/api/chat/unread/mechanic"],
    refetchInterval: 5000,
  });

  const totalUnread = vizoUnread + mechanicUnread;

  // Handle locked mechanic item clicks
  const handleLockedMechanicClick = (e: any) => {
    e.preventDefault();
    navigate("/mechanic");
  };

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

  return (
    <Sidebar className="flex flex-col h-screen">
      <SidebarHeader>
        <div className="px-3 py-3 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-purple-500/5 to-transparent" />
          <div className="relative flex items-center gap-2">
            <div className="relative">
              <Logo size={40} className="text-primary" />
              <div className="absolute -bottom-1 -right-1 h-3 w-3 bg-primary rounded-full animate-pulse" />
            </div>
            <div>
              <h1 className="text-lg font-bold bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
                AutoRAY
              </h1>
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <Bot className="h-2.5 w-2.5 text-purple-500" />
                {t('sidebar.subtitle')}
              </p>
            </div>
          </div>
        </div>
      </SidebarHeader>

      <SidebarContent className="flex-1 overflow-y-auto">
        {/* Main Navigation */}
        <SidebarGroup className="py-1">
          <SidebarGroupLabel className="flex items-center gap-1.5 text-sm py-1">
            <div className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
            {t('sidebar.main')}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainItems.map((item) => (
                <SidebarMenuItem key={item.translationKey}>
                  <SidebarMenuButton asChild>
                    <Link href={item.url} data-testid={item.testId} className="text-sm">
                      <item.icon className="h-4.5 w-4.5" />
                      <span className="text-sm">{t(item.translationKey)}</span>
                      {item.url === "/chat" && totalUnread > 0 && (
                        <Badge 
                          className="ml-auto h-5 w-5 flex items-center justify-center rounded-full text-xs bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg shadow-cyan-500/50 font-bold"
                          data-testid="badge-unread-messages"
                        >
                          {totalUnread > 9 ? "9+" : totalUnread}
                        </Badge>
                      )}
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <Separator />

        {/* Vizo Section - Collapsible Dropdown */}
        <SidebarGroup className="py-1">
          <SidebarGroupContent>
            <Collapsible open={vizoOpen} onOpenChange={setVizoOpen} className="mt-1">
              <CollapsibleTrigger asChild>
                <Button
                  variant="ghost"
                  className="w-full justify-between px-1.5 py-1.5 h-auto hover-elevate"
                  data-testid="button-vizo-collapse"
                >
                  <span className="font-semibold tracking-wide text-sm bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                    Vizo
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
                  {/* Vizo Feed */}
                  <Button
                    variant="ghost"
                    className="w-full justify-start gap-2 px-2 py-1.5 h-auto text-xs text-muted-foreground hover:text-foreground hover-elevate transition-all duration-200"
                    asChild
                  >
                    <Link href="/vizo" data-testid="link-vizo-feed">
                      <FiFilm className="h-4 w-4 text-blue-400" />
                      <span className="text-xs">Vizo Feed</span>
                    </Link>
                  </Button>

                  {/* My Vizo */}
                  <Button
                    variant="ghost"
                    className="w-full justify-start gap-2 px-2 py-1.5 h-auto text-xs text-muted-foreground hover:text-foreground hover-elevate transition-all duration-200"
                    asChild
                  >
                    <Link href="/my-vizo" data-testid="link-my-vizo">
                      <FiUser className="h-4 w-4 text-purple-400" />
                      <span className="text-xs">{t('navigation.myVizo')}</span>
                    </Link>
                  </Button>

                  {/* Network */}
                  <Button
                    variant="ghost"
                    className="w-full justify-start gap-2 px-2 py-1.5 h-auto text-xs text-muted-foreground hover:text-foreground hover-elevate transition-all duration-200"
                    asChild
                  >
                    <Link href="/network" data-testid="link-network">
                      <FiUsers className="h-4 w-4 text-pink-400" />
                      <span className="text-xs">{t('navigation.network')}</span>
                    </Link>
                  </Button>
                </div>
              </CollapsibleContent>
            </Collapsible>
          </SidebarGroupContent>
        </SidebarGroup>

        <Separator />

        {/* Maintenance Section */}
        <SidebarGroup className="py-1">
          <SidebarGroupLabel className="flex items-center gap-1.5 text-sm py-1">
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
                    <Link href={item.url} data-testid={item.testId} className="text-sm">
                      <item.icon className="h-4.5 w-4.5" />
                      <span className="text-sm">{t(item.translationKey)}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <Separator />

        {/* Explore Section - Collapsible Dropdown */}
        <SidebarGroup className="py-1.5">
          <SidebarGroupContent>
            <Collapsible open={exploreOpen} onOpenChange={setExploreOpen} className="mt-1">
              <CollapsibleTrigger asChild>
                <Button
                  variant="ghost"
                  className="w-full justify-between px-1.5 py-1.5 h-auto hover-elevate"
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
                    className="w-full justify-start gap-2 px-2 py-1.5 h-auto text-xs text-muted-foreground hover:text-foreground hover-elevate transition-all duration-200"
                    asChild
                  >
                    <Link href="/explore/mechanics" data-testid="link-explore-find-mechanics">
                      <Wrench className="h-4 w-4 text-blue-400" />
                      <span className="text-xs">Find Mechanics</span>
                    </Link>
                  </Button>

                  {/* Parts Finder */}
                  <Button
                    variant="ghost"
                    className="w-full justify-start gap-2 px-2 py-1.5 h-auto text-xs text-muted-foreground hover:text-foreground hover-elevate transition-all duration-200"
                    asChild
                  >
                    <Link href="/explore/parts" data-testid="link-explore-parts-finder">
                      <Search className="h-4 w-4 text-purple-400" />
                      <span className="text-xs">Parts Finder</span>
                    </Link>
                  </Button>

                  {/* Car Finder */}
                  <Button
                    variant="ghost"
                    className="w-full justify-start gap-2 px-2 py-1.5 h-auto text-xs text-muted-foreground hover:text-foreground hover-elevate transition-all duration-200"
                    asChild
                  >
                    <Link href="/explore/cars" data-testid="link-explore-car-finder">
                      <ShoppingCart className="h-4 w-4 text-cyan-400" />
                      <span className="text-xs">Car Finder</span>
                    </Link>
                  </Button>
                </div>
              </CollapsibleContent>
            </Collapsible>
          </SidebarGroupContent>
        </SidebarGroup>

        <Separator />

        {/* Tools Section - Collapsible Dropdown */}
        <SidebarGroup className="py-1">
          <SidebarGroupContent>
            <Collapsible open={toolsOpen} onOpenChange={setToolsOpen} className="mt-1">
              <CollapsibleTrigger asChild>
                <Button
                  variant="ghost"
                  className="w-full justify-between px-1.5 py-1.5 h-auto hover-elevate"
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
                      className="w-full justify-start gap-2 px-2 py-1.5 h-auto text-xs text-muted-foreground hover:text-foreground hover-elevate transition-all duration-200"
                      asChild
                    >
                      <Link href={item.url} data-testid={item.testId}>
                        <item.icon className="h-4 w-4" />
                        <span className="text-xs">{t(item.translationKey)}</span>
                      </Link>
                    </Button>
                  ))}
                </div>
              </CollapsibleContent>
            </Collapsible>
          </SidebarGroupContent>
        </SidebarGroup>

        <Separator />

        {/* Mechanic Section - ALWAYS VISIBLE */}
        <SidebarGroup className="py-1">
          <SidebarGroupContent>
            <Collapsible open={mechanicOpen} onOpenChange={setMechanicOpen} className="w-full">
              <CollapsibleTrigger asChild>
                <Button
                  variant="ghost"
                  className="w-full justify-between px-1.5 py-1.5 h-auto hover-elevate"
                  data-testid="button-mechanic-collapse"
                >
                  <span className={`font-semibold tracking-wide text-sm bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent ${!hasShop ? 'opacity-50' : ''}`}>
                    Mechanic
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
                  {/* Dashboard - Always Available */}
                  <Button
                    variant="ghost"
                    className="w-full justify-start gap-2 px-2 py-1.5 h-auto text-xs text-muted-foreground hover:text-foreground hover-elevate transition-all duration-200"
                    asChild
                  >
                    <Link href="/mechanic" data-testid="link-mechanic-dashboard">
                      <BarChart3 className="h-4 w-4 text-green-400" />
                      <span className="text-xs">Dashboard</span>
                    </Link>
                  </Button>

                  {/* Setup Shop - Always Available */}
                  {!hasShop && (
                    <Button
                      variant="ghost"
                      className="w-full justify-start gap-2 px-2 py-1.5 h-auto text-xs text-muted-foreground hover:text-foreground hover-elevate transition-all duration-200"
                      asChild
                    >
                      <Link href="/mechanics/new" data-testid="link-mechanic-setup">
                        <Store className="h-4 w-4 text-yellow-400" />
                        <span className="text-xs">Setup Your Shop</span>
                      </Link>
                    </Button>
                  )}

                  {/* Bookings & Appointments - Locked if no shop */}
                  <Button 
                    variant="ghost" 
                    className={`w-full justify-start gap-2 px-2 py-1.5 h-auto text-xs transition-all duration-200 ${
                      hasShop 
                        ? 'text-muted-foreground hover:text-foreground hover-elevate' 
                        : 'opacity-50 cursor-not-allowed text-muted-foreground'
                    }`}
                    disabled={!hasShop}
                    onClick={!hasShop ? handleLockedMechanicClick : undefined}
                    asChild={hasShop}
                  >
                    {hasShop ? (
                      <Link href="/mechanic/bookings" data-testid="link-mechanic-bookings">
                        <Calendar className="h-4 w-4 text-purple-400" />
                        <span className="text-xs">Bookings & Appointments</span>
                      </Link>
                    ) : (
                      <div>
                        <Calendar className="h-4 w-4 text-purple-400" />
                        <span className="text-xs">Bookings & Appointments</span>
                      </div>
                    )}
                  </Button>

                  {/* Messages - Locked if no shop */}
                  <Button 
                    variant="ghost" 
                    className={`w-full justify-start gap-2 px-2 py-1.5 h-auto text-xs transition-all duration-200 ${
                      hasShop 
                        ? 'text-muted-foreground hover:text-foreground hover-elevate' 
                        : 'opacity-50 cursor-not-allowed text-muted-foreground'
                    }`}
                    disabled={!hasShop}
                    onClick={!hasShop ? handleLockedMechanicClick : undefined}
                    asChild={hasShop}
                  >
                    {hasShop ? (
                      <Link href="/mechanic/messages" data-testid="link-mechanic-messages">
                        <MessageCircle className="h-4 w-4 text-cyan-400" />
                        <span className="text-xs">Customer Inbox</span>
                      </Link>
                    ) : (
                      <div>
                        <MessageCircle className="h-4 w-4 text-cyan-400" />
                        <span className="text-xs">Customer Inbox</span>
                      </div>
                    )}
                  </Button>

                  {/* Vehicles - Locked if no shop */}
                  <Button 
                    variant="ghost" 
                    className={`w-full justify-start gap-2 px-2 py-1.5 h-auto text-xs transition-all duration-200 ${
                      hasShop 
                        ? 'text-muted-foreground hover:text-foreground hover-elevate' 
                        : 'opacity-50 cursor-not-allowed text-muted-foreground'
                    }`}
                    disabled={!hasShop}
                    onClick={!hasShop ? handleLockedMechanicClick : undefined}
                    asChild={hasShop}
                  >
                    {hasShop ? (
                      <Link href="/mechanic/vehicles" data-testid="link-mechanic-vehicles">
                        <Car className="h-4 w-4 text-rose-400" />
                        <span className="text-xs">Vehicles in Service</span>
                      </Link>
                    ) : (
                      <div>
                        <Car className="h-4 w-4 text-rose-400" />
                        <span className="text-xs">Vehicles in Service</span>
                      </div>
                    )}
                  </Button>

                  {/* Listings - Locked if no shop */}
                  <Button 
                    variant="ghost" 
                    className={`w-full justify-start gap-2 px-2 py-1.5 h-auto text-xs transition-all duration-200 ${
                      hasShop 
                        ? 'text-muted-foreground hover:text-foreground hover-elevate' 
                        : 'opacity-50 cursor-not-allowed text-muted-foreground'
                    }`}
                    disabled={!hasShop}
                    onClick={!hasShop ? handleLockedMechanicClick : undefined}
                    asChild={hasShop}
                  >
                    {hasShop ? (
                      <Link href="/mechanic/listings" data-testid="link-mechanic-listings">
                        <Store className="h-4 w-4 text-amber-400" />
                        <span className="text-xs">Shop Listings</span>
                      </Link>
                    ) : (
                      <div>
                        <Store className="h-4 w-4 text-amber-400" />
                        <span className="text-xs">Shop Listings</span>
                      </div>
                    )}
                  </Button>

                  {/* Services - Locked if no shop */}
                  <Button 
                    variant="ghost" 
                    className={`w-full justify-start gap-2 px-2 py-1.5 h-auto text-xs transition-all duration-200 ${
                      hasShop 
                        ? 'text-muted-foreground hover:text-foreground hover-elevate' 
                        : 'opacity-50 cursor-not-allowed text-muted-foreground'
                    }`}
                    disabled={!hasShop}
                    onClick={!hasShop ? handleLockedMechanicClick : undefined}
                    asChild={hasShop}
                  >
                    {hasShop ? (
                      <Link href="/mechanic/services" data-testid="link-mechanic-services">
                        <Wrench className="h-4 w-4 text-orange-400" />
                        <span className="text-xs">Services Offered</span>
                      </Link>
                    ) : (
                      <div>
                        <Wrench className="h-4 w-4 text-orange-400" />
                        <span className="text-xs">Services Offered</span>
                      </div>
                    )}
                  </Button>

                  {/* Reviews - Locked if no shop */}
                  <Button 
                    variant="ghost" 
                    className={`w-full justify-start gap-2 px-2 py-1.5 h-auto text-xs transition-all duration-200 ${
                      hasShop 
                        ? 'text-muted-foreground hover:text-foreground hover-elevate' 
                        : 'opacity-50 cursor-not-allowed text-muted-foreground'
                    }`}
                    disabled={!hasShop}
                    onClick={!hasShop ? handleLockedMechanicClick : undefined}
                    asChild={hasShop}
                  >
                    {hasShop ? (
                      <Link href="/mechanic/reviews" data-testid="link-mechanic-reviews">
                        <Star className="h-4 w-4 text-yellow-400" />
                        <span className="text-xs">Reviews & Ratings</span>
                      </Link>
                    ) : (
                      <div>
                        <Star className="h-4 w-4 text-yellow-400" />
                        <span className="text-xs">Reviews & Ratings</span>
                      </div>
                    )}
                  </Button>

                  {/* Settings - Locked if no shop */}
                  <Button 
                    variant="ghost" 
                    className={`w-full justify-start gap-2 px-2 py-1.5 h-auto text-xs transition-all duration-200 ${
                      hasShop 
                        ? 'text-muted-foreground hover:text-foreground hover-elevate' 
                        : 'opacity-50 cursor-not-allowed text-muted-foreground'
                    }`}
                    disabled={!hasShop}
                    onClick={!hasShop ? handleLockedMechanicClick : undefined}
                    asChild={hasShop}
                  >
                    {hasShop ? (
                      <Link href="/mechanic/settings" data-testid="link-mechanic-settings">
                        <Settings className="h-4 w-4 text-gray-400" />
                        <span className="text-xs">Shop Settings</span>
                      </Link>
                    ) : (
                      <div>
                        <Settings className="h-4 w-4 text-gray-400" />
                        <span className="text-xs">Shop Settings</span>
                      </div>
                    )}
                  </Button>

                  {/* AI Tools - Locked if no shop */}
                  <Button 
                    variant="ghost" 
                    className={`w-full justify-start gap-2 px-2 py-1.5 h-auto text-xs transition-all duration-200 ${
                      hasShop 
                        ? 'text-muted-foreground hover:text-foreground hover-elevate' 
                        : 'opacity-50 cursor-not-allowed text-muted-foreground'
                    }`}
                    disabled={!hasShop}
                    onClick={!hasShop ? handleLockedMechanicClick : undefined}
                    asChild={hasShop}
                  >
                    {hasShop ? (
                      <Link href="/mechanic/ai-tools" data-testid="link-mechanic-ai-tools">
                        <Brain className="h-4 w-4 text-pink-400" />
                        <span className="text-xs">EvoSync AI Tools</span>
                      </Link>
                    ) : (
                      <div>
                        <Brain className="h-4 w-4 text-pink-400" />
                        <span className="text-xs">EvoSync AI Tools</span>
                      </div>
                    )}
                  </Button>
                </div>
              </CollapsibleContent>
            </Collapsible>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="flex-shrink-0">
        {user && (
          <div className="px-2 py-2 space-y-2">
            <SidebarUserCard />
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
