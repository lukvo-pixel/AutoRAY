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

// Animation styles for hologram icons and neon glow
const animationStyles = `
  @keyframes hologram-flicker {
    0%, 100% { opacity: 1; transform: rotate(0deg); }
    50% { opacity: 0.85; transform: rotate(2deg); }
  }

  @keyframes neon-glow-pulse {
    0%, 100% { box-shadow: inset 3px 0 0 #4DF2FF, 0 0 8px rgba(77, 242, 255, 0.3); }
    50% { box-shadow: inset 3px 0 0 #4DF2FF, 0 0 12px rgba(77, 242, 255, 0.5); }
  }

  @keyframes hologram-hover {
    0% { transform: rotateY(0deg); }
    100% { transform: rotateY(15deg); }
  }

  .hologram-icon {
    transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  .hologram-icon:hover {
    animation: hologram-flicker 0.4s ease-in-out;
  }

  .neon-active-pill {
    animation: neon-glow-pulse 2s ease-in-out infinite;
    border-radius: 0.375rem;
  }

  .sidebar-glass {
    backdrop-filter: blur(12px);
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.05) 0%, rgba(59, 130, 246, 0.03) 100%);
    border-right: 1px solid rgba(255, 255, 255, 0.08);
  }

  .section-divider {
    background: linear-gradient(to right, transparent, rgba(77, 242, 255, 0.2), transparent);
    height: 0.5px;
  }
`;

export function AppSidebar() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [location] = useLocation();
  const [vizoOpen, setVizoOpen] = useState(true);
  const [toolsOpen, setToolsOpen] = useState(true);
  const [mechanicOpen, setMechanicOpen] = useState(true);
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

  // Check if menu item is active
  const isActive = (url: string) => {
    if (url === "/" && location === "/") return true;
    return location.startsWith(url) && url !== "/";
  };

  return (
    <>
      <style>{animationStyles}</style>
      <Sidebar className="flex flex-col h-screen sidebar-glass">
        <SidebarHeader>
          <div className="px-3 py-3 relative overflow-hidden rounded-lg">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-purple-500/5 to-transparent" />
            <div className="relative flex items-center gap-2">
              <div className="relative">
                <Logo size={40} className="text-primary hologram-icon" />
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
          <SidebarGroup className="py-1 space-y-0.5">
            <SidebarGroupLabel className="flex items-center gap-1.5 text-xs py-1 px-1 mb-0.5">
              <div className="h-1.5 w-1.5 rounded-full bg-cyan-400 shadow-lg shadow-cyan-400/50" />
              <span className="tracking-widest text-[10px] font-semibold text-cyan-300/70 uppercase">{t('sidebar.main')}</span>
            </SidebarGroupLabel>
            <div className="section-divider mb-1" />
            <SidebarGroupContent>
              <SidebarMenu>
                {mainItems.map((item) => {
                  const active = isActive(item.url);
                  return (
                    <SidebarMenuItem key={item.translationKey}>
                      <SidebarMenuButton asChild>
                        <Link 
                          href={item.url} 
                          data-testid={item.testId} 
                          className={`text-sm transition-all duration-300 ${
                            active 
                              ? "neon-active-pill text-cyan-300 bg-cyan-500/10" 
                              : "hover:text-cyan-200"
                          }`}
                        >
                          <item.icon className="h-4 w-4 hologram-icon" />
                          <span className="text-xs">{t(item.translationKey)}</span>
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
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          {/* Maintenance Section */}
          <SidebarGroup className="py-1 space-y-0.5">
            <SidebarGroupLabel className="flex items-center gap-1.5 text-xs py-1 px-1 mb-0.5">
              <div className="h-1.5 w-1.5 rounded-full bg-yellow-400 shadow-lg shadow-yellow-400/50" />
              <span className="tracking-widest text-[10px] font-semibold text-yellow-300/70 uppercase">{t('sidebar.maintenance')}</span>
              <Badge variant="outline" className="ml-auto border-purple-500/20 text-purple-500/70 text-[9px] px-1 py-0 h-4">
                <Bot className="h-2 w-2 mr-0.5" />
                AI
              </Badge>
            </SidebarGroupLabel>
            <div className="section-divider mb-1" />
            <SidebarGroupContent>
              <SidebarMenu>
                {maintenanceItems.map((item) => {
                  const active = isActive(item.url);
                  return (
                    <SidebarMenuItem key={item.translationKey}>
                      <SidebarMenuButton asChild>
                        <Link 
                          href={item.url} 
                          data-testid={item.testId} 
                          className={`text-sm transition-all duration-300 ${
                            active 
                              ? "neon-active-pill text-yellow-300 bg-yellow-500/10" 
                              : "hover:text-yellow-200"
                          }`}
                        >
                          <item.icon className="h-4 w-4 hologram-icon" />
                          <span className="text-xs">{t(item.translationKey)}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          {/* Vizo Section - Collapsible */}
          <SidebarGroup className="py-1 space-y-0.5">
            <SidebarGroupLabel className="flex items-center gap-1.5 text-xs py-1 px-1 mb-0.5">
              <div className="h-1.5 w-1.5 rounded-full bg-blue-400 shadow-lg shadow-blue-400/50" />
              <span className="tracking-widest text-[10px] font-semibold text-blue-300/70 uppercase">Vizo</span>
            </SidebarGroupLabel>
            <div className="section-divider mb-1" />
            <SidebarGroupContent>
              <Collapsible open={vizoOpen} onOpenChange={setVizoOpen} className="mt-0">
                <CollapsibleTrigger asChild>
                  <Button
                    variant="ghost"
                    className="w-full justify-between px-2 py-0.5 h-auto hover-elevate text-blue-300 text-xs"
                    data-testid="button-vizo-collapse"
                  >
                    <span className="font-semibold tracking-wide text-xs text-blue-300">
                      {vizoOpen ? "Hide" : "Show"} Vizo
                    </span>
                    <ChevronDown 
                      className={`h-4 w-4 text-blue-400 transition-transform duration-300 ${
                        vizoOpen ? "" : "-rotate-90"
                      }`} 
                    />
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="transition-all duration-300 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0">
                  <div className="pl-2 mt-0.5 space-y-0.5">
                    <Button
                      variant="ghost"
                      className="w-full justify-start gap-2 px-2 py-0.5 h-auto text-xs text-muted-foreground hover:text-blue-200 hover-elevate transition-all duration-200"
                      asChild
                    >
                      <Link href="/vizo" data-testid="link-vizo-feed">
                        <FiFilm className="h-4 w-4 text-blue-400 hologram-icon" />
                        <span className="text-xs">Vizo Feed</span>
                      </Link>
                    </Button>

                    <Button
                      variant="ghost"
                      className="w-full justify-start gap-2 px-2 py-0.5 h-auto text-xs text-muted-foreground hover:text-blue-200 hover-elevate transition-all duration-200"
                      asChild
                    >
                      <Link href="/my-vizo" data-testid="link-my-vizo">
                        <FiUser className="h-4 w-4 text-purple-400 hologram-icon" />
                        <span className="text-xs">{t('navigation.myVizo')}</span>
                      </Link>
                    </Button>
                  </div>
                </CollapsibleContent>
              </Collapsible>
            </SidebarGroupContent>
          </SidebarGroup>

          {/* Tools Section - Collapsible */}
          <SidebarGroup className="py-1 space-y-0.5">
            <SidebarGroupLabel className="flex items-center gap-1.5 text-xs py-1 px-1 mb-0.5">
              <div className="h-1.5 w-1.5 rounded-full bg-purple-400 shadow-lg shadow-purple-400/50" />
              <span className="tracking-widest text-[10px] font-semibold text-purple-300/70 uppercase">{t('sidebar.tools')}</span>
            </SidebarGroupLabel>
            <div className="section-divider mb-1" />
            <SidebarGroupContent>
              <Collapsible open={toolsOpen} onOpenChange={setToolsOpen} className="mt-0">
                <CollapsibleTrigger asChild>
                  <Button
                    variant="ghost"
                    className="w-full justify-between px-2 py-0.5 h-auto hover-elevate text-purple-300 text-xs"
                    data-testid="button-tools-collapse"
                  >
                    <span className="font-semibold tracking-wide text-xs text-purple-300">
                      {toolsOpen ? "Hide" : "Show"} Tools
                    </span>
                    <ChevronDown 
                      className={`h-4 w-4 text-purple-400 transition-transform duration-300 ${
                        toolsOpen ? "" : "-rotate-90"
                      }`} 
                    />
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="transition-all duration-300 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0">
                  <div 
                    ref={toolsDropdownRef}
                    className="pl-2 mt-0.5 space-y-0.5"
                  >
                    {toolsItems.map((item) => (
                      <Button
                        key={item.translationKey}
                        variant="ghost"
                        className="w-full justify-start gap-2 px-2 py-1.5 h-auto text-xs text-muted-foreground hover:text-purple-200 hover-elevate transition-all duration-200"
                        asChild
                      >
                        <Link href={item.url} data-testid={item.testId}>
                          <item.icon className="h-4 w-4 text-purple-400 hologram-icon" />
                          <span className="text-xs">{t(item.translationKey)}</span>
                        </Link>
                      </Button>
                    ))}
                  </div>
                </CollapsibleContent>
              </Collapsible>
            </SidebarGroupContent>
          </SidebarGroup>

          {/* Mechanic Section - Collapsible */}
          <SidebarGroup className="py-1 space-y-0.5">
            <SidebarGroupLabel className="flex items-center gap-1.5 text-xs py-1 px-1 mb-0.5">
              <div className="h-1.5 w-1.5 rounded-full bg-green-400 shadow-lg shadow-green-400/50" />
              <span className="tracking-widest text-[10px] font-semibold text-green-300/70 uppercase">Mechanic</span>
            </SidebarGroupLabel>
            <div className="section-divider mb-1" />
            <SidebarGroupContent>
              <Collapsible open={mechanicOpen} onOpenChange={setMechanicOpen} className="w-full">
                <CollapsibleTrigger asChild>
                  <Button
                    variant="ghost"
                    className={`w-full justify-between px-2 py-0.5 h-auto hover-elevate text-green-300 text-xs ${!hasShop ? 'opacity-50' : ''}`}
                    data-testid="button-mechanic-collapse"
                  >
                    <span className="font-semibold tracking-wide text-xs">
                      {mechanicOpen ? "Hide" : "Show"} Mechanic
                    </span>
                    <ChevronDown 
                      className={`h-4 w-4 text-green-400 transition-transform duration-300 ${
                        mechanicOpen ? "" : "-rotate-90"
                      }`} 
                    />
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="transition-all duration-300 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0">
                  <div 
                    ref={mechanicDropdownRef}
                    className="pl-2 mt-0.5 space-y-0.5"
                  >
                    {/* Dashboard */}
                    <Button
                      variant="ghost"
                      className="w-full justify-start gap-2 px-2 py-0.5 h-auto text-xs text-muted-foreground hover:text-green-200 hover-elevate transition-all duration-200"
                      asChild
                    >
                      <Link href="/mechanic" data-testid="link-mechanic-dashboard">
                        <BarChart3 className="h-4 w-4 text-green-400 hologram-icon" />
                        <span className="text-xs">Dashboard</span>
                      </Link>
                    </Button>

                    {/* Setup Pricing */}
                    <Button
                      variant="ghost"
                      className="w-full justify-start gap-2 px-2 py-1.5 h-auto text-xs text-muted-foreground hover:text-green-200 hover-elevate transition-all duration-200"
                      asChild
                    >
                      <Link href="/mechanics/new" data-testid="link-mechanic-setup">
                        <Store className="h-4 w-4 text-yellow-400 hologram-icon" />
                        <span className="text-xs">Setup Pricing & Services</span>
                      </Link>
                    </Button>

                    {/* Bookings */}
                    <Button 
                      variant="ghost" 
                      className="w-full justify-start gap-2 px-2 py-1.5 h-auto text-xs text-muted-foreground hover:text-green-200 hover-elevate transition-all duration-200"
                      asChild
                      data-testid="link-mechanic-bookings"
                    >
                      <Link href="/mechanic/bookings">
                        <Calendar className="h-4 w-4 text-purple-400 hologram-icon" />
                        <span className="text-xs">Bookings & Appointments</span>
                      </Link>
                    </Button>

                    {/* Messages */}
                    <Button 
                      variant="ghost" 
                      className="w-full justify-start gap-2 px-2 py-1.5 h-auto text-xs text-muted-foreground hover:text-green-200 hover-elevate transition-all duration-200"
                      asChild
                      data-testid="link-mechanic-messages"
                    >
                      <Link href="/mechanic/messages">
                        <MessageCircle className="h-4 w-4 text-cyan-400 hologram-icon" />
                        <span className="text-xs">Customer Inbox</span>
                      </Link>
                    </Button>

                    {/* Vehicles */}
                    <Button 
                      variant="ghost" 
                      className="w-full justify-start gap-2 px-2 py-1.5 h-auto text-xs text-muted-foreground hover:text-green-200 hover-elevate transition-all duration-200"
                      asChild
                      data-testid="link-mechanic-vehicles"
                    >
                      <Link href="/mechanic/vehicles">
                        <Car className="h-4 w-4 text-rose-400 hologram-icon" />
                        <span className="text-xs">Vehicles in Service</span>
                      </Link>
                    </Button>

                    {/* Listings */}
                    <Button 
                      variant="ghost" 
                      className="w-full justify-start gap-2 px-2 py-1.5 h-auto text-xs text-muted-foreground hover:text-green-200 hover-elevate transition-all duration-200"
                      asChild
                      data-testid="link-mechanic-listings"
                    >
                      <Link href="/mechanic/listings">
                        <Store className="h-4 w-4 text-amber-400 hologram-icon" />
                        <span className="text-xs">Shop Listings</span>
                      </Link>
                    </Button>

                    {/* Services */}
                    <Button 
                      variant="ghost" 
                      className="w-full justify-start gap-2 px-2 py-1.5 h-auto text-xs text-muted-foreground hover:text-green-200 hover-elevate transition-all duration-200"
                      asChild
                      data-testid="link-mechanic-services"
                    >
                      <Link href="/mechanic/services">
                        <Wrench className="h-4 w-4 text-orange-400 hologram-icon" />
                        <span className="text-xs">Services Offered</span>
                      </Link>
                    </Button>

                    {/* Reviews */}
                    <Button 
                      variant="ghost" 
                      className="w-full justify-start gap-2 px-2 py-1.5 h-auto text-xs text-muted-foreground hover:text-green-200 hover-elevate transition-all duration-200"
                      asChild
                      data-testid="link-mechanic-reviews"
                    >
                      <Link href="/mechanic/reviews">
                        <Star className="h-4 w-4 text-yellow-400 hologram-icon" />
                        <span className="text-xs">Reviews & Ratings</span>
                      </Link>
                    </Button>

                    {/* Settings */}
                    <Button 
                      variant="ghost" 
                      className="w-full justify-start gap-2 px-2 py-1.5 h-auto text-xs text-muted-foreground hover:text-green-200 hover-elevate transition-all duration-200"
                      asChild
                      data-testid="link-mechanic-settings"
                    >
                      <Link href="/mechanic/settings">
                        <Settings className="h-4 w-4 text-gray-400 hologram-icon" />
                        <span className="text-xs">Shop Settings</span>
                      </Link>
                    </Button>

                    {/* AI Tools */}
                    <Button 
                      variant="ghost" 
                      className="w-full justify-start gap-2 px-2 py-1.5 h-auto text-xs text-muted-foreground hover:text-green-200 hover-elevate transition-all duration-200"
                      asChild
                      data-testid="link-mechanic-ai-tools"
                    >
                      <Link href="/mechanic/ai-tools">
                        <Brain className="h-4 w-4 text-pink-400 hologram-icon" />
                        <span className="text-xs">EvoSync AI Tools</span>
                      </Link>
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
    </>
  );
}
