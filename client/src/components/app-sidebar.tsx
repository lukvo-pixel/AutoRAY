import { useState, useRef, useEffect } from "react";
import { Car, LayoutDashboard, Wrench, History, Settings, LogOut, Sparkles, Search, Box, Bot, ShoppingCart, CreditCard, User, Globe, Video, BookOpen, Calendar, Film, Users, ChevronDown, ChevronRight, Brain, Zap, Store, MessageCircle, BarChart3, DollarSign, Star, Gauge, Bookmark } from "lucide-react";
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

// Premium sidebar style system - Enhanced glass aesthetic matching navbar
const sidebarStyles = `
  .sidebar-premium {
    --sidebar: rgba(10, 10, 14, 0.55);
    --sidebar-foreground: rgba(255, 255, 255, 0.9);
    --sidebar-primary: var(--theme-accent, #00E5FF);
    --sidebar-primary-foreground: #ffffff;
    --sidebar-accent: rgba(255, 255, 255, 0.08);
    --sidebar-accent-foreground: var(--theme-accent, #00E5FF);
    --sidebar-ring: var(--theme-accent, #00E5FF);
    --sidebar-border: rgba(255, 255, 255, 0.06);
  }

  :root {
    --sidebar-text-color: rgba(255,255,255,0.75);
    --sidebar-text-active: #ffffff;
    --sidebar-icon-color: rgba(255,255,255,0.65);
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
    background: rgba(10, 10, 14, 0.55) !important;
    backdrop-filter: blur(28px) !important;
    -webkit-backdrop-filter: blur(28px) !important;
    border-right: 1px solid rgba(255, 255, 255, 0.1) !important;
    box-shadow: inset -1px 0px 1px rgba(255,255,255,0.03) !important;
  }

  .sidebar-brand {
    position: relative;
    padding: 24px 20px;
    margin-bottom: 8px;
    background: transparent;
    border-bottom: 1px solid rgba(255,255,255,0.05);
    overflow: hidden;
  }

  .sidebar-brand .brand-glow {
    position: absolute;
    inset: 0;
    background: none;
    filter: none;
    z-index: 1;
  }

  .brand-title {
    position: relative;
    z-index: 2;
    font-size: 20px;
    font-weight: 700;
    color: rgba(255,255,255,0.92);
    letter-spacing: -0.3px;
    margin: 0;
  }

  .brand-subtitle {
    position: relative;
    z-index: 2;
    margin: 3px 0 0 0;
    font-size: 11px;
    letter-spacing: 0.3px;
    color: rgba(200,220,255,0.45);
  }

  .sidebar-section-title {
    font-size: 11px;
    letter-spacing: 0.6px;
    color: var(--sidebar-text-color);
    margin: 20px 0 10px 20px;
    text-transform: uppercase;
    font-weight: 600;
    padding: 0 2px;
  }

  .nav-item-premium {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 16px;
    border-radius: 8px;
    color: var(--sidebar-text-color);
    cursor: pointer;
    transition: all 0.2s ease;
    position: relative;
    font-size: 14px;
    font-weight: 500;
    letter-spacing: -0.1px;
  }

  .nav-item-premium:hover {
    background: rgba(255, 255, 255, 0.05);
    color: rgba(255,255,255,0.9);
  }

  .nav-item-premium svg {
    width: 16px;
    height: 16px;
    flex-shrink: 0;
    stroke-width: 1.5;
    color: #4FD1C5;
    filter: drop-shadow(0 0 6px rgba(79, 209, 197, 0.6));
    transition: all 0.2s ease;
  }

  .nav-item-premium:hover svg {
    color: #00E5FF;
    filter: drop-shadow(0 0 10px rgba(79, 209, 197, 0.8));
  }

  .nav-item-premium.active {
    background: rgba(255, 255, 255, 0.08);
    border: none;
    color: var(--sidebar-text-active);
    box-shadow: inset 2px 0 0 var(--theme-accent, #00E5FF);
    padding: 10px 16px;
  }

  .nav-item-premium.active svg {
    color: var(--theme-accent, #00E5FF);
    filter: drop-shadow(0 0 8px var(--theme-accent-glow, rgba(0, 229, 255, 0.6)));
  }

  .section-collapse-btn {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: 8px 16px;
    cursor: pointer;
    transition: all 0.2s ease;
    background: none;
    border: none;
    color: var(--sidebar-text-color);
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.6px;
    font-weight: 600;
  }

  .section-collapse-btn:hover {
    color: var(--theme-accent, #00E5FF);
  }

  .section-collapse-chevron {
    width: 14px;
    height: 14px;
    color: rgba(255,255,255,0.5);
    transition: transform 0.2s ease;
  }

  .dropdown-menu {
    background: transparent;
    border-left: 2px solid rgba(255, 255, 255, 0.1);
    margin-left: 12px;
    padding-left: 8px;
    border-radius: 6px;
  }

  .dropdown-item {
    padding: 10px 16px;
    border-radius: 6px;
    transition: all 0.2s ease;
    font-size: 14px;
    font-weight: 500;
    color: var(--sidebar-text-color);
    letter-spacing: -0.1px;
  }

  .dropdown-item:hover {
    background: rgba(255, 255, 255, 0.05);
    color: rgba(255, 255, 255, 0.95);
  }

  .sidebar-profile {
    background: rgba(255,255,255,0.05);
    border: 1px solid rgba(255,255,255,0.08);
    border-radius: 10px;
    backdrop-filter: blur(10px);
  }

  /* Dark mode support */
  .dark {
    --sidebar-text-color: rgba(255,255,255,0.7);
    --sidebar-text-active: #ffffff;
    --sidebar-icon-color: rgba(255,255,255,0.6);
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

  // Fetch unread message counts - WebSocket in NotificationContext invalidates cache for real-time updates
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
      <Sidebar className="fixed left-0 top-0 h-full w-64 bg-[rgba(10,10,14,0.55)] backdrop-blur-2xl border-r border-white/10 shadow-[inset_-1px_0px_1px_rgba(255,255,255,0.03)] flex flex-col text-white z-50 sidebar-premium">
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
                const isMessagesItem = item.url === "/chat";
                const hasUnread = isMessagesItem && totalUnread > 0;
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
                        {isMessagesItem ? (
                          <div className="relative flex items-center gap-2">
                            <span>{t(item.translationKey)}</span>
                            {hasUnread ? (
                              <span
                                className="absolute -top-1 left-[36px] h-[7px] w-[7px] rounded-full bg-cyan-300 shadow-[0_0_10px_4px_rgba(0,255,255,0.9)] animate-pulse-glow z-50"
                                data-testid="indicator-unread-messages"
                              />
                            ) : (
                              <span
                                className="absolute -top-1 left-[36px] h-[6px] w-[6px] rounded-full bg-white/10 border border-white/10 backdrop-blur-md shadow-[0_0_3px_rgba(255,255,255,0.15)] z-50"
                                data-testid="indicator-read-messages"
                              />
                            )}
                          </div>
                        ) : (
                          <span>{t(item.translationKey)}</span>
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

                <Button
                  variant="ghost"
                  className="dropdown-item w-full justify-start px-0 h-auto"
                  asChild
                >
                  <Link href="/saved-reels" data-testid="link-saved-reels">
                    <Bookmark className="w-4.5 h-4.5 flex-shrink-0" />
                    <span>Saved Reels</span>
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
