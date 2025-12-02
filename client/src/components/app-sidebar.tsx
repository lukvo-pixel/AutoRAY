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

// Premium sidebar style system - Hybrid Tesla × Cyberpunk
const sidebarStyles = `
  :root {
    --accent: #00E5FF;
    --accent-soft: #12B8D9;
    --accent-purple: #6C4DFF;
    --text-primary: rgba(255,255,255,0.9);
    --text-secondary: rgba(190,210,230,0.55);
    --text-muted: rgba(150,170,200,0.35);
    --sidebar-bg: linear-gradient(180deg, #0B0F14 0%, #0D121A 100%);
    --sidebar-border: rgba(0,200,255,0.08);
    --hover-bg: rgba(0, 200, 255, 0.08);
    --active-bg: rgba(0, 220, 255, 0.14);
  }

  .sidebar-premium {
    background: var(--sidebar-bg);
    border-right: 1px solid var(--sidebar-border);
    box-shadow: 0 0 40px rgba(0,220,255,0.05);
  }

  .sidebar-section-title {
    font-size: 11px;
    letter-spacing: 0.06em;
    color: var(--text-muted);
    margin: 14px 0 6px 10px;
    text-transform: uppercase;
    font-weight: 600;
    padding: 0 2px;
  }

  .nav-item-premium {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 10px 14px;
    border-radius: 12px;
    color: var(--text-secondary);
    cursor: pointer;
    transition: all 0.25s ease;
    position: relative;
    font-size: 15px;
    font-weight: 500;
  }

  .nav-item-premium:hover {
    background: var(--hover-bg);
    color: var(--text-primary);
  }

  .nav-item-premium svg {
    width: 18px;
    height: 18px;
    stroke-width: 1.5;
    color: #9FEAFF;
    filter: drop-shadow(0 0 6px rgba(0,220,255,0.35));
    transition: all 0.25s ease;
  }

  .nav-item-premium:hover svg {
    color: var(--accent);
    filter: drop-shadow(0 0 10px rgba(0,220,255,0.50));
  }

  .nav-item-premium.active {
    background: var(--active-bg);
    border-left: 3px solid var(--accent);
    backdrop-filter: blur(10px);
    box-shadow: 0 0 18px rgba(0, 220, 255, 0.20);
    color: white;
    padding-left: 11px;
  }

  .nav-item-premium.active svg {
    color: var(--accent);
    filter: drop-shadow(0 0 10px rgba(0,220,255,0.60));
  }

  .section-collapse-btn {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: 6px 0;
    cursor: pointer;
    transition: all 0.2s ease;
    background: none;
    border: none;
    color: var(--text-muted);
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    font-weight: 600;
  }

  .section-collapse-btn:hover {
    color: var(--text-primary);
  }

  .section-collapse-chevron {
    width: 14px;
    height: 14px;
    transition: transform 0.2s ease;
  }

  .dropdown-menu {
    background: rgba(10,20,35,0.52);
    border: 1px solid rgba(0,200,255,0.12);
    backdrop-filter: blur(14px);
    border-radius: 14px;
    padding: 12px;
  }

  .dropdown-item {
    padding: 10px 14px;
    border-radius: 10px;
    transition: all 0.25s ease;
    font-size: 15px;
    font-weight: 500;
    color: var(--text-secondary);
  }

  .dropdown-item:hover {
    background: rgba(0, 200, 255, 0.08);
    color: var(--text-primary);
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
      <style>{sidebarStyles}</style>
      <Sidebar className="flex flex-col h-screen sidebar-premium">
        <SidebarHeader>
          <div className="px-1 py-3 relative overflow-hidden">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Logo size={36} className="text-white" />
              </div>
              <div>
                <h1 className="text-base font-semibold text-white">
                  AutoRAY
                </h1>
                <p className="text-xs text-slate-400">Automotive AI</p>
              </div>
            </div>
          </div>
        </SidebarHeader>

        <SidebarContent className="flex-1 overflow-y-auto px-2">
          {/* Main Navigation */}
          <div className="py-1">
            <div className="sidebar-section-title">{t('sidebar.main')}</div>
            <SidebarMenu className="space-y-1">
              {mainItems.map((item) => {
                const active = isActive(item.url);
                return (
                  <SidebarMenuItem key={item.translationKey}>
                    <SidebarMenuButton asChild>
                      <Link 
                        href={item.url} 
                        data-testid={item.testId}
                        className={`nav-item-premium transition-all duration-200 ${
                          active ? "active" : ""
                        }`}
                      >
                        <item.icon className="flex-shrink-0" />
                        <span>{t(item.translationKey)}</span>
                        {item.url === "/chat" && totalUnread > 0 && (
                          <Badge 
                            className="ml-auto h-5 w-5 flex items-center justify-center rounded-full text-xs bg-cyan-500 text-white font-bold shadow-lg shadow-cyan-500/40"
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
          </div>

          {/* Maintenance Section */}
          <div className="py-1">
            <div className="sidebar-section-title">{t('sidebar.maintenance')}</div>
            <SidebarMenu className="space-y-1">
              {maintenanceItems.map((item) => {
                const active = isActive(item.url);
                return (
                  <SidebarMenuItem key={item.translationKey}>
                    <SidebarMenuButton asChild>
                      <Link 
                        href={item.url} 
                        data-testid={item.testId}
                        className={`nav-item-premium transition-all duration-200 ${
                          active ? "active" : ""
                        }`}
                      >
                        <item.icon className="flex-shrink-0" />
                        <span>{t(item.translationKey)}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </div>

          {/* Vizo Section */}
          <div className="py-1">
            <Collapsible open={vizoOpen} onOpenChange={setVizoOpen}>
              <CollapsibleTrigger asChild>
                <button className="section-collapse-btn">
                  <span className="sidebar-section-title mb-0">Vizo</span>
                  <ChevronDown 
                    className={`section-collapse-chevron ${
                      vizoOpen ? "" : "-rotate-90"
                    }`} 
                  />
                </button>
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-2 space-y-1 dropdown-menu">
                <Button
                  variant="ghost"
                  className="dropdown-item w-full justify-start px-0 h-auto"
                  asChild
                >
                  <Link href="/vizo" data-testid="link-vizo-feed">
                    <FiFilm className="w-4.5 h-4.5 flex-shrink-0" />
                    <span>Vizo Feed</span>
                  </Link>
                </Button>

                <Button
                  variant="ghost"
                  className="dropdown-item w-full justify-start px-0 h-auto"
                  asChild
                >
                  <Link href="/my-vizo" data-testid="link-my-vizo">
                    <FiUser className="w-4.5 h-4.5 flex-shrink-0" />
                    <span>{t('navigation.myVizo')}</span>
                  </Link>
                </Button>
              </CollapsibleContent>
            </Collapsible>
          </div>

          {/* Tools Section */}
          <div className="py-1">
            <Collapsible open={toolsOpen} onOpenChange={setToolsOpen}>
              <CollapsibleTrigger asChild>
                <button className="section-collapse-btn">
                  <span className="sidebar-section-title mb-0">{t('sidebar.tools')}</span>
                  <ChevronDown 
                    className={`section-collapse-chevron ${
                      toolsOpen ? "" : "-rotate-90"
                    }`} 
                  />
                </button>
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-2 space-y-1 dropdown-menu">
                <div 
                  ref={toolsDropdownRef}
                >
                  {toolsItems.map((item) => (
                    <Button
                      key={item.translationKey}
                      variant="ghost"
                      className="dropdown-item w-full justify-start px-0 h-auto"
                      asChild
                    >
                      <Link href={item.url} data-testid={item.testId}>
                        <item.icon className="w-4.5 h-4.5 flex-shrink-0" />
                        <span>{t(item.translationKey)}</span>
                      </Link>
                    </Button>
                  ))}
                </div>
              </CollapsibleContent>
            </Collapsible>
          </div>

          {/* Mechanic Section */}
          <div className="py-1">
            <Collapsible open={mechanicOpen} onOpenChange={setMechanicOpen}>
              <CollapsibleTrigger asChild>
                <button className={`section-collapse-btn ${!hasShop ? 'opacity-50' : ''}`}>
                  <span className="sidebar-section-title mb-0">Mechanic</span>
                  <ChevronDown 
                    className={`section-collapse-chevron ${
                      mechanicOpen ? "" : "-rotate-90"
                    }`} 
                  />
                </button>
              </CollapsibleTrigger>
              <CollapsibleContent className="mt-2 space-y-1 dropdown-menu">
                <div 
                  ref={mechanicDropdownRef}
                >
                  <Button
                    variant="ghost"
                    className="dropdown-item w-full justify-start px-0 h-auto"
                    asChild
                  >
                    <Link href="/mechanic" data-testid="link-mechanic-dashboard">
                      <BarChart3 className="w-4.5 h-4.5 flex-shrink-0" />
                      <span>Dashboard</span>
                    </Link>
                  </Button>

                  <Button
                    variant="ghost"
                    className="dropdown-item w-full justify-start px-0 h-auto"
                    asChild
                  >
                    <Link href="/mechanics/new" data-testid="link-mechanic-setup">
                      <Store className="w-4.5 h-4.5 flex-shrink-0" />
                      <span>Setup Pricing</span>
                    </Link>
                  </Button>

                  <Button 
                    variant="ghost" 
                    className="dropdown-item w-full justify-start px-0 h-auto"
                    asChild
                    data-testid="link-mechanic-bookings"
                  >
                    <Link href="/mechanic/bookings">
                      <Calendar className="w-4.5 h-4.5 flex-shrink-0" />
                      <span>Bookings</span>
                    </Link>
                  </Button>

                  <Button 
                    variant="ghost" 
                    className="dropdown-item w-full justify-start px-0 h-auto"
                    asChild
                    data-testid="link-mechanic-messages"
                  >
                    <Link href="/mechanic/messages">
                      <MessageCircle className="w-4.5 h-4.5 flex-shrink-0" />
                      <span>Customer Inbox</span>
                    </Link>
                  </Button>

                  <Button 
                    variant="ghost" 
                    className="dropdown-item w-full justify-start px-0 h-auto"
                    asChild
                    data-testid="link-mechanic-vehicles"
                  >
                    <Link href="/mechanic/vehicles">
                      <Car className="w-4.5 h-4.5 flex-shrink-0" />
                      <span>Vehicles</span>
                    </Link>
                  </Button>

                  <Button 
                    variant="ghost" 
                    className="dropdown-item w-full justify-start px-0 h-auto"
                    asChild
                    data-testid="link-mechanic-listings"
                  >
                    <Link href="/mechanic/listings">
                      <Store className="w-4.5 h-4.5 flex-shrink-0" />
                      <span>Shop Listings</span>
                    </Link>
                  </Button>

                  <Button 
                    variant="ghost" 
                    className="dropdown-item w-full justify-start px-0 h-auto"
                    asChild
                    data-testid="link-mechanic-services"
                  >
                    <Link href="/mechanic/services">
                      <Wrench className="w-4.5 h-4.5 flex-shrink-0" />
                      <span>Services</span>
                    </Link>
                  </Button>

                  <Button 
                    variant="ghost" 
                    className="dropdown-item w-full justify-start px-0 h-auto"
                    asChild
                    data-testid="link-mechanic-reviews"
                  >
                    <Link href="/mechanic/reviews">
                      <Star className="w-4.5 h-4.5 flex-shrink-0" />
                      <span>Reviews</span>
                    </Link>
                  </Button>

                  <Button 
                    variant="ghost" 
                    className="dropdown-item w-full justify-start px-0 h-auto"
                    asChild
                    data-testid="link-mechanic-settings"
                  >
                    <Link href="/mechanic/settings">
                      <Settings className="w-4.5 h-4.5 flex-shrink-0" />
                      <span>Settings</span>
                    </Link>
                  </Button>

                  <Button 
                    variant="ghost" 
                    className="dropdown-item w-full justify-start px-0 h-auto"
                    asChild
                    data-testid="link-mechanic-ai-tools"
                  >
                    <Link href="/mechanic/ai-tools">
                      <Brain className="w-4.5 h-4.5 flex-shrink-0" />
                      <span>EvoSync AI</span>
                    </Link>
                  </Button>
                </div>
              </CollapsibleContent>
            </Collapsible>
          </div>
        </SidebarContent>

        <SidebarFooter className="flex-shrink-0 border-t border-white/5">
          {user && (
            <div className="px-0 py-2 space-y-2">
              <SidebarUserCard />
              <Button
                variant="outline"
                className="w-full hover-elevate text-xs"
                onClick={handleLogout}
                data-testid="button-logout"
              >
                <LogOut className="h-3.5 w-3.5 mr-2" />
                {t('common.logout')}
              </Button>
            </div>
          )}
        </SidebarFooter>
      </Sidebar>
    </>
  );
}
