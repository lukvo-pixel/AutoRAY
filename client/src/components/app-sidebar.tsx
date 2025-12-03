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
import { useMessageWebSocket } from "@/hooks/useMessageWebSocket";
import { useNotification } from "@/contexts/notification-context";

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

// Premium sidebar style system - EvoSync Color System
const sidebarStyles = `
  :root {
    --accent: #00E5FF;
    --accent-soft: #12B8D9;
    --accent-purple: #6C4DFF;
    --text-primary: rgba(255,255,255,0.9);
    --text-secondary: rgba(190,210,230,0.55);
    --text-muted: rgba(150,170,200,0.35);
    --sidebar-bg: var(--sidebar-bg, #0B0F14);
    --sidebar-border: rgba(255,255,255,0.06);
    --hover-bg: rgba(0,229,255,0.07);
    --active-bg: linear-gradient(135deg, rgba(0, 229, 255, 0.25), rgba(108, 77, 255, 0.20));
  }

  .sidebar-premium {
    background: var(--bg-primary);
    border-right: 1px solid rgba(255,255,255,0.06);
    backdrop-filter: blur(8px);
    box-shadow: 0 0 40px var(--accent-glow);
  }

  .sidebar-brand {
    position: relative;
    padding: 32px 24px;
    margin-bottom: 10px;
    background: linear-gradient(135deg, var(--accent-glow), rgba(108, 77, 255, 0.18));
    border-bottom: 1px solid rgba(255,255,255,0.06);
    border-radius: 0 0 14px 14px;
    overflow: hidden;
  }

  .sidebar-brand .brand-glow {
    position: absolute;
    inset: 0;
    background: radial-gradient(circle at 30% 40%, var(--accent-glow), rgba(108, 77, 255, 0.25), rgba(0,0,0,0));
    filter: blur(40px);
    z-index: 1;
  }

  .brand-title {
    position: relative;
    z-index: 2;
    font-size: 26px;
    font-weight: 800;
    color: var(--text-primary);
    text-shadow: 0 0 12px var(--accent-glow);
    margin: 0;
  }

  .brand-subtitle {
    position: relative;
    z-index: 2;
    margin: 4px 0 0 0;
    font-size: 12px;
    letter-spacing: 0.5px;
    color: rgba(220,240,255,0.55);
  }

  .sidebar-section-title {
    font-size: 11px;
    letter-spacing: 0.8px;
    color: rgba(0, 229, 255, 0.7);
    margin: 26px 0 12px 22px;
    text-transform: uppercase;
    font-weight: 600;
    padding: 0 2px;
  }

  .nav-item-premium {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 12px 20px;
    border-radius: 10px;
    color: rgba(255,255,255,0.75);
    cursor: pointer;
    transition: all 0.2s ease;
    position: relative;
    font-size: 15px;
    font-weight: 500;
  }

  .nav-item-premium:hover {
    background: var(--hover-bg);
    color: #fff;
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
    border: 1px solid rgba(0, 229, 255, 0.4);
    color: #FFFFFF;
    box-shadow: 0 0 12px rgba(0, 229, 255, 0.20);
    padding: 12px 20px;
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
    color: rgba(0, 229, 255, 0.7);
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.8px;
    font-weight: 600;
  }

  .section-collapse-btn:hover {
    color: #00E5FF;
  }

  .section-collapse-chevron {
    width: 14px;
    height: 14px;
    transition: transform 0.2s ease;
  }

  .dropdown-menu {
    background: rgba(255,255,255,0.03);
    border-left: 2px solid rgba(0,229,255,0.25);
    margin-left: 12px;
    padding-left: 10px;
    border-radius: 8px;
  }

  .dropdown-item {
    padding: 12px 20px;
    border-radius: 10px;
    transition: all 0.2s ease;
    font-size: 15px;
    font-weight: 500;
    color: rgba(255,255,255,0.75);
  }

  .dropdown-item:hover {
    background: rgba(0,229,255,0.07);
    color: #00E5FF;
  }

  .sidebar-profile {
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 14px;
    backdrop-filter: blur(10px);
  }
`;

export function AppSidebar() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const [location] = useLocation();
  const [vizoOpen, setVizoOpen] = useState(false);
  const [toolsOpen, setToolsOpen] = useState(false);
  const [mechanicOpen, setMechanicOpen] = useState(false);
  const toolsDropdownRef = useRef<HTMLDivElement>(null);
  const mechanicDropdownRef = useRef<HTMLDivElement>(null);
  const [, navigate] = useLocation();
  
  const { hasShop, isLoading } = useMechanicContext();
  const { activeConversation, activeTab } = useNotification();

  // Connect WebSocket for real-time messages
  useMessageWebSocket({
    userId: user?.id || null,
    activeConversationId: activeConversation,
    activeTab: activeTab,
  });

  // Fetch unread message counts - WebSocket invalidates cache for real-time updates
  const { data: vizoUnread = 0 } = useQuery<number>({
    queryKey: ["/api/chat/unread/vizo"],
  });

  const { data: mechanicUnread = 0 } = useQuery<number>({
    queryKey: ["/api/chat/unread/mechanic"],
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
        <SidebarHeader className="p-0">
          <div className="sidebar-brand">
            <div className="brand-glow"></div>
            <div className="flex items-center gap-3">
              {/* Holographic Diamond AI Emblem */}
              <div className="relative h-12 w-12 flex items-center justify-center flex-shrink-0">
                {/* Outer holographic diamond */}
                <div
                  className="
                    h-10 w-10 rotate-45 rounded-lg 
                    bg-gradient-to-br from-cyan-400 via-emerald-300 to-blue-500
                    opacity-90 shadow-[0_0_25px_rgba(0,255,240,0.4)]
                    animate-diamondPulse
                  "
                />

                {/* Inner AI Core */}
                <div
                  className="
                    absolute h-4 w-4 rounded-full 
                    bg-[rgba(0,255,240,0.8)]
                    shadow-[0_0_20px_rgba(0,255,240,0.9)]
                    animate-coreGlow
                  "
                />

                {/* Micro-outline for crisp shape */}
                <div
                  className="
                    absolute h-10 w-10 rotate-45 rounded-lg 
                    border border-cyan-300/40
                    pointer-events-none
                  "
                />
              </div>
              <div>
                <h1 className="brand-title">AutoRAY</h1>
                <p className="brand-subtitle">Automotive AI</p>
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
