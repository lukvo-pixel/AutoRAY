import { Car, LayoutDashboard, Wrench, History, Settings, LogOut, Sparkles, Search, Box } from "lucide-react";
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
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { Separator } from "@/components/ui/separator";
import futuristicCarLogo from "@assets/generated_images/Futuristic_car_logo_icon_39e7b6f2.png";

const menuItems = [
  {
    title: "Dashboard",
    url: "/",
    icon: LayoutDashboard,
    testId: "link-dashboard",
  },
  {
    title: "My Vehicles",
    url: "/vehicles",
    icon: Car,
    testId: "link-vehicles",
  },
  {
    title: "Add Maintenance",
    url: "/maintenance/new",
    icon: Wrench,
    testId: "link-add-maintenance",
  },
  {
    title: "Service History",
    url: "/history",
    icon: History,
    testId: "link-history",
  },
  {
    title: "Parts Finder",
    url: "/parts-finder",
    icon: Search,
    testId: "link-parts-finder",
  },
  {
    title: "3D Car Hologram",
    url: "/car-hologram",
    icon: Box,
    testId: "link-car-hologram",
  },
  {
    title: "EVO AI Assistant",
    url: "/ai-assistant",
    icon: Sparkles,
    testId: "link-ai-assistant",
  },
];

export function AppSidebar() {
  const { user } = useAuth();

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  return (
    <Sidebar>
      <SidebarContent>
        <SidebarGroup>
          <div className="px-4 py-6">
            <div className="flex items-center gap-3">
              <img 
                src={futuristicCarLogo} 
                alt="AutoRAI Logo" 
                className="h-10 w-10 object-contain"
              />
              <div>
                <h1 className="text-xl font-semibold">AutoRAI</h1>
                <p className="text-xs text-muted-foreground">AI-Powered Fleet</p>
              </div>
            </div>
          </div>
        </SidebarGroup>

        <Separator />

        <SidebarGroup>
          <SidebarGroupLabel>Navigation</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <Link href={item.url} data-testid={item.testId}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.title}</span>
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
            <div className="flex items-center gap-3">
              <Avatar className="h-9 w-9">
                <AvatarImage src={user.profileImageUrl || undefined} className="object-cover" />
                <AvatarFallback>
                  {user.firstName?.charAt(0) || user.email?.charAt(0) || "U"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate" data-testid="text-user-name">
                  {user.firstName && user.lastName
                    ? `${user.firstName} ${user.lastName}`
                    : user.firstName || user.email}
                </p>
                <p className="text-xs text-muted-foreground truncate" data-testid="text-user-email">
                  {user.email}
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              className="w-full"
              onClick={handleLogout}
              data-testid="button-logout"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Log Out
            </Button>
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
