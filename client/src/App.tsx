import { Switch, Route, useLocation } from "wouter";
import { useState, useEffect } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { CombinedThemeDropdown } from "@/components/combined-theme-dropdown";
import { LanguageSelector } from "@/components/language-selector";
import { DesignCustomizer } from "@/components/design-customizer";
import { FloatingChat } from "@/components/floating-chat";
import { ExploreNav } from "@/components/explore-nav";
import { CommentsProvider } from "@/contexts/comments-context";
import { RecommendationProvider } from "@/contexts/recommendation-context";
import { MechanicProvider } from "@/contexts/mechanic-context";
import { NotificationProvider } from "@/contexts/notification-context";
import { NotificationContainer } from "@/components/notification-container";
import { useAuth } from "@/hooks/useAuth";
import { usePredictionSSE } from "@/hooks/usePredictionSSE";
import { PageTransition } from "@/components/page-transition";
import { AnimatePresence } from "framer-motion";
import { lazy, Suspense } from "react";
import { Loader2 } from "lucide-react";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import PrivacyPolicy from "@/pages/privacy-policy";
import TermsOfService from "@/pages/terms-of-service";
import "@/i18n/config";

// Premium navbar styles - Hybrid Tesla × Cyberpunk
const navbarStyles = `
  .navbar-premium {
    position: fixed;
    top: 0;
    width: 100%;
    height: 64px;
    background: rgba(15, 23, 42, 0.45);
    backdrop-filter: blur(18px);
    -webkit-backdrop-filter: blur(18px);
    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
    display: flex;
    align-items: center;
    padding: 0 24px;
    z-index: 999;
    transform: translateZ(0);
  }

  .navbar-premium::after {
    content: "";
    position: absolute;
    bottom: 0;
    left: 0;
    width: 100%;
    height: 1px;
    background: linear-gradient(
      90deg,
      rgba(0, 229, 255, 0.45),
      rgba(108, 77, 255, 0.35)
    );
  }

  .navbar-title {
    font-size: 18px;
    font-weight: 600;
    color: rgba(255,255,255,0.92);
  }

  .navbar-icon {
    height: 22px;
    width: 22px;
    color: #9FEAFF;
    filter: drop-shadow(0 0 4px rgba(0,220,255,0.25));
    transition: 0.2s;
  }

  .navbar-icon:hover {
    color: #00E5FF;
  }

  .navbar-user {
    display: flex;
    align-items: center;
    gap: 14px;
  }

  .navbar-avatar {
    width: 34px;
    height: 34px;
    border-radius: 50%;
    border: 2px solid rgba(255,255,255,0.15);
    box-shadow: 0 0 12px rgba(0,229,255,0.15);
  }

  .theme-picker {
    display: flex;
    gap: 8px;
    margin-right: 16px;
    align-items: center;
  }

  .theme-color {
    width: 18px;
    height: 18px;
    border-radius: 50%;
    cursor: pointer;
    border: 2px solid rgba(255,255,255,0.35);
    transition: all 0.25s ease;
  }

  .theme-color:hover {
    transform: scale(1.15);
  }

  .theme-color[data-theme="teal"] {
    background: #00E5FF;
  }

  .theme-color[data-theme="purple"] {
    background: #8257FF;
  }

  .theme-color[data-theme="magenta"] {
    background: #FF2BC3;
  }

  .theme-color[data-theme="gold"] {
    background: #F5C15C;
  }

  .theme-painter {
    display: flex;
    gap: 16px;
    align-items: center;
    background: rgba(25, 28, 35, 0.35);
    padding: 10px 16px;
    border-radius: 14px;
    backdrop-filter: blur(20px);
    border: 1px solid rgba(255,255,255,0.08);
  }

  .theme-group {
    display: flex;
    flex-direction: row;
    gap: 8px;
    align-items: center;
  }

  .theme-group label {
    font-size: 12px;
    color: #cfd7e0;
    opacity: 0.6;
    margin-right: 6px;
  }

  .theme-swatch,
  .border-swatch {
    width: 20px;
    height: 20px;
    border-radius: 6px;
    cursor: pointer;
    border: 2px solid rgba(255,255,255,0.3);
    transition: 0.2s ease;
  }

  .theme-swatch:hover,
  .border-swatch:hover {
    transform: scale(1.15);
    border-color: white;
  }

  .theme-swatch[data-color="teal"],
  .border-swatch[data-border="teal"] {
    background: #00e5ff;
  }

  .theme-swatch[data-color="purple"],
  .border-swatch[data-border="purple"] {
    background: #7b4dff;
  }

  .theme-swatch[data-color="blue"],
  .border-swatch[data-border="blue"] {
    background: #3a9bff;
  }

  .theme-swatch[data-color="magenta"],
  .border-swatch[data-border="magenta"] {
    background: #ff2bc3;
  }

  .theme-swatch[data-color="green"],
  .border-swatch[data-border="green"] {
    background: #3cff9a;
  }

  .theme-swatch[data-color="gold"],
  .border-swatch[data-border="gold"] {
    background: #f5c15c;
  }
`;

// Lazy load heavy components
const Dashboard = lazy(() => import("@/pages/dashboard"));
const Vehicles = lazy(() => import("@/pages/vehicles"));
const VehicleForm = lazy(() => import("@/pages/vehicle-form"));
const MaintenanceForm = lazy(() => import("@/pages/maintenance-form"));
const Maintenance = lazy(() => import("@/pages/maintenance"));
const ServiceHistory = lazy(() => import("@/pages/service-history"));
const AIAssistant = lazy(() => import("@/pages/ai-assistant"));
const PartsEncyclopedia = lazy(() => import("@/pages/parts-encyclopedia"));
const CarHologram = lazy(() => import("@/pages/car-hologram"));
const Payment = lazy(() => import("@/pages/payment"));
const Profile = lazy(() => import("@/pages/profile"));
const Vizo = lazy(() => import("@/pages/vizo"));
const MyVizo = lazy(() => import("@/pages/my-vizo"));
const Marketplace = lazy(() => import("@/pages/marketplace"));
const MechanicsMarketplace = lazy(() => import("@/pages/mechanics-marketplace"));
const ExplorePartsFinder = lazy(() => import("@/pages/explore-parts-finder"));
const ExploreCarFinder = lazy(() => import("@/pages/explore-car-finder"));
const MechanicProfile = lazy(() => import("@/pages/mechanic-profile"));
const MechanicOnboarding = lazy(() => import("@/pages/mechanic-onboarding"));
const MechanicCreateListing = lazy(() => import("@/pages/mechanic-create-listing"));
const MechanicDashboard = lazy(() => import("@/pages/mechanic-dashboard"));
const MechanicSubscriptionPayment = lazy(() => import("@/pages/mechanic-subscription-payment"));
const MechanicLeadsDashboard = lazy(() => import("@/pages/mechanic-leads-dashboard"));
const MechanicShop = lazy(() => import("@/pages/mechanic-shop"));
const MechanicListings = lazy(() => import("@/pages/mechanic-listings"));
const MechanicServices = lazy(() => import("@/pages/mechanic-services"));
const MechanicReviews = lazy(() => import("@/pages/mechanic-reviews"));
const MechanicSettingsPage = lazy(() => import("@/pages/mechanic-settings"));
const MechanicBookings = lazy(() => import("@/pages/mechanic-bookings"));
const MechanicMessagesPage = lazy(() => import("@/pages/mechanic-messages"));
const MechanicVehicles = lazy(() => import("@/pages/mechanic-vehicles"));
const MechanicListingsPage = lazy(() => import("@/pages/mechanic-listings-page"));
const MechanicServicesPage = lazy(() => import("@/pages/mechanic-services-page"));
const MechanicReviewsPage = lazy(() => import("@/pages/mechanic-reviews-page"));
const MechanicAITools = lazy(() => import("@/pages/mechanic-ai-tools"));
const RequestService = lazy(() => import("@/pages/request-service"));
const AIQuoteGenerator = lazy(() => import("@/pages/ai-tools-quote-generator"));
const AIRepairCostEstimator = lazy(() => import("@/pages/ai-tools-cost-estimator"));
const AIPartsFinder = lazy(() => import("@/pages/ai-tools-parts-finder"));
const AIAutoReply = lazy(() => import("@/pages/ai-tools-auto-reply"));
const MechanicEditListing = lazy(() => import("@/pages/mechanic-edit-listing"));
const ChatPage = lazy(() => import("@/pages/chat"));
const PartsEncyclopediaAsKnowledgeGrid = lazy(() => import("@/pages/parts-encyclopedia"));
const ManageServicesPricing = lazy(() => import("@/pages/manage-services-pricing"));
const ListCarForm = lazy(() => import("@/pages/list-car"));
const MarketplaceUsed = lazy(() => import("@/pages/marketplace-used"));
const CarSellerDashboard = lazy(() => import("@/pages/car-seller-dashboard"));

// Loading fallback component
const PageLoader = () => (
  <div className="flex items-center justify-center h-screen w-full bg-background">
    <div className="flex flex-col items-center gap-4">
      <Loader2 className="h-8 w-8 animate-spin text-primary" />
      <p className="text-sm text-muted-foreground">Loading...</p>
    </div>
  </div>
);

// Wrap components with PageTransition
const withTransition = (Component: any) => () => (
  <PageTransition>
    <Component />
  </PageTransition>
);

function Router() {
  const { isAuthenticated, isLoading } = useAuth();
  const [location] = useLocation();

  return (
    <div key={location}>
      <AnimatePresence mode="wait">
        <Suspense fallback={<PageLoader />}>
          <Switch>
            {/* Public routes */}
            <Route path="/parts-encyclopedia" component={withTransition(PartsEncyclopedia)} />
            <Route path="/vizo-knowledge-grid" component={withTransition(PartsEncyclopediaAsKnowledgeGrid)} />
            <Route path="/explore/mechanics" component={withTransition(MechanicsMarketplace)} />
            <Route path="/explore/mechanics/create" component={withTransition(MechanicCreateListing)} />
            <Route path="/explore/mechanics/:id" component={withTransition(MechanicProfile)} />
            <Route path="/explore/parts" component={withTransition(ExplorePartsFinder)} />
            <Route path="/explore/cars" component={withTransition(ExploreCarFinder)} />
            <Route path="/request-service" component={withTransition(RequestService)} />
            <Route path="/car-hologram" component={withTransition(CarHologram)} />
            <Route path="/marketplace" component={withTransition(Marketplace)} />
            <Route path="/privacy-policy" component={withTransition(PrivacyPolicy)} />
            <Route path="/terms-of-service" component={withTransition(TermsOfService)} />
            
            {isLoading || !isAuthenticated ? (
              <Route path="/" component={withTransition(Landing)} />
            ) : (
              <>
                <Route path="/" component={withTransition(Dashboard)} />
                <Route path="/vehicles" component={withTransition(Vehicles)} />
                <Route path="/vehicles/new" component={withTransition(VehicleForm)} />
                <Route path="/vehicles/:id/edit" component={withTransition(VehicleForm)} />
                <Route path="/maintenance" component={withTransition(Maintenance)} />
                <Route path="/maintenance-plan" component={withTransition(Maintenance)} />
                <Route path="/maintenance/new" component={withTransition(MaintenanceForm)} />
                <Route path="/history" component={withTransition(ServiceHistory)} />
                <Route path="/vizo" component={withTransition(Vizo)} />
                <Route path="/my-vizo" component={withTransition(MyVizo)} />
                <Route path="/ai-assistant" component={withTransition(AIAssistant)} />
                <Route path="/payment" component={withTransition(Payment)} />
                <Route path="/profile" component={withTransition(Profile)} />
                <Route path="/chat" component={withTransition(ChatPage)} />
                <Route path="/messages/vizo" component={withTransition(ChatPage)} />
                <Route path="/messages/mechanic" component={withTransition(ChatPage)} />
                
                {/* Mechanic routes - specific paths BEFORE catch-all */}
                <Route path="/mechanic" component={withTransition(MechanicDashboard)} />
                <Route path="/mechanic/bookings" component={withTransition(MechanicBookings)} />
                <Route path="/mechanic/messages" component={withTransition(MechanicMessagesPage)} />
                <Route path="/mechanic/vehicles" component={withTransition(MechanicVehicles)} />
                <Route path="/mechanic/listings" component={withTransition(MechanicListingsPage)} />
                <Route path="/mechanic/services" component={withTransition(MechanicServicesPage)} />
                <Route path="/mechanic/services/manage" component={withTransition(ManageServicesPricing)} />
                <Route path="/mechanic/reviews" component={withTransition(MechanicReviewsPage)} />
                <Route path="/mechanic/settings" component={withTransition(MechanicSettingsPage)} />
                <Route path="/mechanic/ai-tools/quote-generator" component={withTransition(AIQuoteGenerator)} />
                <Route path="/mechanic/ai-tools/cost-estimator" component={withTransition(AIRepairCostEstimator)} />
                <Route path="/mechanic/ai-tools/parts-finder" component={withTransition(AIPartsFinder)} />
                <Route path="/mechanic/ai-tools/auto-reply" component={withTransition(AIAutoReply)} />
                <Route path="/mechanic/ai-tools" component={withTransition(MechanicAITools)} />
                <Route path="/mechanic/edit/:id" component={withTransition(MechanicEditListing)} />
                
                {/* Specific mechanic routes BEFORE catch-all dynamic route */}
                <Route path="/mechanics/new" component={withTransition(MechanicOnboarding)} />
                <Route path="/mechanics/dashboard" component={withTransition(MechanicDashboard)} />
                <Route path="/mechanics/leads" component={withTransition(MechanicLeadsDashboard)} />
                <Route path="/mechanics/subscription" component={withTransition(MechanicSubscriptionPayment)} />
                <Route path="/marketplace/list-car" component={withTransition(ListCarForm)} />
                <Route path="/marketplace/used" component={withTransition(MarketplaceUsed)} />
                <Route path="/car-finder/seller-dashboard" component={withTransition(CarSellerDashboard)} />
                
                {/* Catch-all dynamic profile route */}
                <Route path="/mechanic/:id" component={withTransition(MechanicProfile)} />
              </>
            )}
            <Route component={withTransition(NotFound)} />
          </Switch>
        </Suspense>
      </AnimatePresence>
    </div>
  );
}

function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();
  const [backgroundTheme, setBackgroundTheme] = useState<"default" | "neon" | "cyberpunk" | "matrix" | "sunset">(() => {
    return (localStorage.getItem("dashboard-background") as "default" | "neon" | "cyberpunk" | "matrix" | "sunset") || "default";
  });
  const [accentColor, setAccentColor] = useState<"cyberpunk" | "ocean" | "sunset" | "matrix" | "purple">(() => {
    return (localStorage.getItem("app-accent-color") as "cyberpunk" | "ocean" | "sunset" | "matrix" | "purple") || "cyberpunk";
  });
  const [colorMode, setColorMode] = useState<"light" | "dark">(() => {
    return (localStorage.getItem("color-mode") as "light" | "dark") || "dark";
  });
  
  // SSE listener for real-time prediction updates (continues even when tab changes)
  usePredictionSSE(isAuthenticated);

  // Initialize theme painter
  useEffect(() => {
    const root = document.documentElement;
    const themeColors: Record<string, string> = {
      teal: "#00e5ff",
      purple: "#7b4dff",
      blue: "#3a9bff",
      magenta: "#ff2bc3",
      green: "#3cff9a",
      gold: "#f5c15c"
    };

    // Theme color swatches
    document.querySelectorAll(".theme-swatch").forEach(swatch => {
      swatch.addEventListener("click", () => {
        const color = themeColors[(swatch as HTMLElement).dataset.color || ""];
        if (color) {
          root.style.setProperty("--accent", color);
          localStorage.setItem("theme-accent", color);
        }
      });
    });

    // Border color swatches
    document.querySelectorAll(".border-swatch").forEach(swatch => {
      swatch.addEventListener("click", () => {
        const color = themeColors[(swatch as HTMLElement).dataset.border || ""];
        if (color) {
          root.style.setProperty("--border-accent", color);
          localStorage.setItem("theme-border", color);
        }
      });
    });

    // Load saved theme on mount
    const savedAccent = localStorage.getItem("theme-accent");
    const savedBorder = localStorage.getItem("theme-border");
    if (savedAccent) root.style.setProperty("--accent", savedAccent);
    if (savedBorder) root.style.setProperty("--border-accent", savedBorder);
  }, []);

  // Apply color mode to document with proper scoping
  useEffect(() => {
    if (typeof document !== 'undefined') {
      if (colorMode === "light") {
        document.documentElement.classList.add("light");
      } else {
        document.documentElement.classList.remove("light");
      }
    }
  }, [colorMode]);

  // Custom sidebar width for automotive application
  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  if (isLoading || !isAuthenticated) {
    return (
      <>
        <Toaster />
        <Router />
      </>
    );
  }

  return (
    <>
      <style>{navbarStyles}</style>
      <NotificationProvider>
        <CommentsProvider>
          <RecommendationProvider>
            <MechanicProvider>
              <SidebarProvider style={style as React.CSSProperties}>
              <div className="flex h-screen w-full">
                <AppSidebar />
              <div className="flex flex-col flex-1 pt-16">
                <header className="navbar-premium flex items-center justify-between gap-4 flex-shrink-0 relative">
                  <div className="flex items-center gap-3">
                    <SidebarTrigger data-testid="button-sidebar-toggle" className="navbar-icon" />
                    <ExploreNav />
                  </div>
                  <div className="navbar-user ml-auto">
                    <div className="theme-painter">
                      <div className="theme-group">
                        <label>Theme</label>
                        <div className="theme-swatch" data-color="teal" title="Teal" />
                        <div className="theme-swatch" data-color="purple" title="Purple" />
                        <div className="theme-swatch" data-color="blue" title="Blue" />
                        <div className="theme-swatch" data-color="magenta" title="Magenta" />
                        <div className="theme-swatch" data-color="green" title="Green" />
                        <div className="theme-swatch" data-color="gold" title="Gold" />
                      </div>
                      <div className="theme-group">
                        <label>Border</label>
                        <div className="border-swatch" data-border="teal" title="Teal" />
                        <div className="border-swatch" data-border="purple" title="Purple" />
                        <div className="border-swatch" data-border="blue" title="Blue" />
                        <div className="border-swatch" data-border="magenta" title="Magenta" />
                        <div className="border-swatch" data-border="green" title="Green" />
                        <div className="border-swatch" data-border="gold" title="Gold" />
                      </div>
                    </div>
                    <DesignCustomizer />
                    <LanguageSelector />
                    <CombinedThemeDropdown
                      currentUITheme={backgroundTheme}
                      currentAccentColor={accentColor}
                      currentColorMode={colorMode}
                      onUIThemeChange={(theme) => {
                        setBackgroundTheme(theme);
                        localStorage.setItem("dashboard-background", theme);
                      }}
                      onAccentColorChange={(color) => {
                        setAccentColor(color);
                        localStorage.setItem("app-accent-color", color);
                        // Apply accent color theme
                        document.documentElement.classList.remove(
                          "theme-cyberpunk",
                          "theme-ocean",
                          "theme-sunset",
                          "theme-matrix",
                          "theme-purple"
                        );
                        document.documentElement.classList.add(`theme-${color}`);
                      }}
                      onColorModeChange={(mode) => {
                        setColorMode(mode);
                        localStorage.setItem("color-mode", mode);
                      }}
                    />
                  </div>
                </header>
              <main className="flex-1 overflow-y-auto">
                <Router />
              </main>
              </div>
            </div>
              <Toaster />
              <NotificationContainer />
            </SidebarProvider>
            <FloatingChat />
          </MechanicProvider>
        </RecommendationProvider>
      </CommentsProvider>
      </NotificationProvider>
    </>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AppContent />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
