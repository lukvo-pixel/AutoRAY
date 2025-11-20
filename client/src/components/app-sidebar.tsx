import { Car, LayoutDashboard, Wrench, History, Settings, LogOut, Sparkles, Search, Box, Bot, ShoppingCart, CreditCard, User, Globe, Video, Upload, BookOpen, Calendar, Film, Users } from "lucide-react";
import { Link } from "wouter";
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
    translationKey: "navigation.vizo",
    url: "/vizo",
    icon: Video,
    testId: "link-vizo",
    category: "Main",
  },
  {
    translationKey: "navigation.myVizo",
    url: "/my-vizo",
    icon: Film,
    testId: "link-my-vizo",
    category: "Main",
  },
  {
    translationKey: "navigation.network",
    url: "/network",
    icon: Users,
    testId: "link-network",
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
    translationKey: "navigation.importMaintenance",
    url: "/maintenance/import",
    icon: Upload,
    testId: "link-import-maintenance",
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
    translationKey: "navigation.internationalParts",
    url: "/international-parts",
    icon: Globe,
    testId: "link-international-parts",
    category: "Tools",
  },
  {
    translationKey: "navigation.payment",
    url: "/payment",
    icon: CreditCard,
    testId: "link-payment",
    category: "Tools",
  },
];

export function AppSidebar() {
  const { user } = useAuth();
  const { t } = useTranslation();

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  const mainItems = menuItems.filter(item => item.category === "Main");
  const maintenanceItems = menuItems.filter(item => item.category === "Maintenance");
  const toolsItems = menuItems.filter(item => item.category === "Tools");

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

        {/* Tools Section with AI indicator */}
        <SidebarGroup>
          <SidebarGroupLabel className="flex items-center gap-2">
            <div className="h-1.5 w-1.5 rounded-full bg-chart-2 animate-pulse" />
            {t('sidebar.tools')}
            <Badge variant="outline" className="ml-auto border-purple-500/30 text-purple-500 text-[10px] px-1 py-0">
              <Bot className="h-2.5 w-2.5 mr-0.5" />
              AI
            </Badge>
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {toolsItems.map((item) => (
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
      </SidebarContent>

      <SidebarFooter>
        {user && (
          <div className="p-4 space-y-4">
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
