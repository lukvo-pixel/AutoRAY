import { useState } from "react";
import { Car, LayoutDashboard, Wrench, History, Settings, LogOut, Sparkles, Search, Box, Bot, ShoppingCart, CreditCard, User, Globe, Video, BookOpen, Calendar, Film, Users, ChevronDown, ChevronRight, Brain, Zap } from "lucide-react";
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
    translationKey: "navigation.partsFinder",
    url: "/parts-finder",
    icon: Search,
    testId: "link-parts-finder",
    category: "Tools",
  },
  {
    translationKey: "navigation.carFinder",
    url: "/car-finder",
    icon: ShoppingCart,
    testId: "link-car-finder",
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
    translationKey: "navigation.findMechanics",
    url: "/find-mechanics",
    icon: Wrench,
    testId: "link-find-mechanics",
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
  const [toolsOpen, setToolsOpen] = useState(false);

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  const mainItems = menuItems.filter(item => item.category === "Main");
  const maintenanceItems = menuItems.filter(item => item.category === "Maintenance");
  const toolsItems = menuItems.filter(item => item.category === "Tools");
  const paymentItem = menuItems.find(item => item.category === "Payment");

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="px-4 py-6 relative overflow-hidden">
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
        <SidebarGroup>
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
        <SidebarGroup>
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

        {/* Tools Section - Collapsible */}
        <SidebarGroup>
          <SidebarGroupLabel className="flex items-center gap-2">
            <div className="h-1.5 w-1.5 rounded-full bg-chart-2 animate-pulse" />
            <div className="flex items-center gap-2 flex-1">
              <Collapsible open={toolsOpen} onOpenChange={setToolsOpen} className="flex-1">
                <CollapsibleTrigger asChild>
                  <Button
                    variant="ghost"
                    className="w-full justify-between px-0 py-1.5 h-auto hover-elevate"
                    data-testid="button-tools-collapse"
                  >
                    <span className="font-semibold text-sm">{t('sidebar.tools')}</span>
                    <ChevronDown 
                      className={`h-4 w-4 text-muted-foreground transition-transform duration-300 ${
                        toolsOpen ? "" : "-rotate-90"
                      }`} 
                    />
                  </Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="absolute left-0 right-0 top-full mt-0 bg-sidebar border-t border-border/50 transition-all duration-300">
                  <div className="pl-8 pr-3 py-2 space-y-1">
                    {toolsItems.map((item) => (
                      <Button
                        key={item.translationKey}
                        variant="ghost"
                        className={`w-full justify-start gap-3 px-3 py-2 h-auto text-sm transition-all duration-200 ${
                          location === item.url
                            ? 'bg-chart-2/10 text-chart-2 font-medium'
                            : 'text-muted-foreground hover:text-foreground'
                        } hover-elevate`}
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
            </div>
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {toolsItems.map((item) => (
                <SidebarMenuItem key={item.translationKey} className={toolsOpen ? "hidden" : ""}>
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
