import { Switch, Route, useLocation } from "wouter";
import { useState, useEffect } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { LanguageSelector } from "@/components/language-selector";
import { DesignCustomizer } from "@/components/design-customizer";
import { CombinedThemeSettings } from "@/components/combined-theme-settings";
import { SettingsDropdown } from "@/components/settings-dropdown";
import { NotificationBell } from "@/components/notification-bell";
import { loadSavedThemes } from "@/lib/theme-system";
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
import { Loader2, Settings as SettingsIcon } from "lucide-react";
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

  @keyframes fadeIn {
    from {
      opacity: 0;
    }
    to {
      opacity: 1;
    }
  }

  @keyframes slideInFromTop {
    from {
      transform: translateY(-8px);
      opacity: 0;
    }
    to {
      transform: translateY(0);
      opacity: 1;
    }
  }

  .animate-in {
    animation: fadeIn 0.2s ease-out;
  }

  .fade-in {
    animation: fadeIn 0.2s ease-out;
  }

  .slide-in-from-top-2 {
    animation: slideInFromTop 0.2s ease-out;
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
const ModificationsHub = lazy(() => import("@/pages/modifications-hub"));
const ModificationsCategory = lazy(() => import("@/pages/modifications-category"));
const ModificationDetail = lazy(() => import("@/pages/modification-detail"));
const KnowledgeGrid = lazy(() => import("@/pages/knowledge-grid"));
const ModificationHub = lazy(() => import("@/pages/modification-hub"));
const SavedReels = lazy(() => import("@/pages/saved-reels"));
const VizoLive = lazy(() => import("@/pages/vizo/live"));
const VizoFollowRequests = lazy(() => import("@/pages/vizo/requests"));
const Settings = lazy(() => import("@/pages/settings"));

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
                <Route path="/vizo/live" component={withTransition(VizoLive)} />
                <Route path="/vizo/requests" component={withTransition(VizoFollowRequests)} />
                <Route path="/my-vizo" component={withTransition(MyVizo)} />
                <Route path="/saved-reels" component={withTransition(SavedReels)} />
                <Route path="/ai" component={withTransition(AIAssistant)} />
                <Route path="/ai-assistant" component={withTransition(AIAssistant)} />
                <Route path="/payment" component={withTransition(Payment)} />
                <Route path="/profile" component={withTransition(Profile)} />
                <Route path="/chat" component={withTransition(ChatPage)} />
                <Route path="/messages" component={withTransition(ChatPage)} />
                <Route path="/messages/vizo" component={withTransition(ChatPage)} />
                <Route path="/messages/mechanic" component={withTransition(ChatPage)} />
                <Route path="/settings" component={withTransition(Settings)} />
                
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
                <Route path="/modifications" component={withTransition(ModificationsHub)} />
                <Route path="/modifications/:category/:modId" component={withTransition(ModificationDetail)} />
                <Route path="/modifications/:category" component={withTransition(ModificationsCategory)} />
                <Route path="/knowledge-grid" component={withTransition(KnowledgeGrid)} />
                <Route path="/knowledge-grid/modifications" component={withTransition(ModificationHub)} />
                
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
  const [, navigate] = useLocation();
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

  // Prefetch Vizo clips as soon as user is authenticated for instant loading
  useEffect(() => {
    if (isAuthenticated) {
      queryClient.prefetchQuery({
        queryKey: ["/api/vizos"],
        queryFn: () => fetch("/api/vizos", { credentials: "include" }).then(r => r.json()),
        staleTime: 1000 * 60 * 5, // 5 minutes
      });
    }
  }, [isAuthenticated]);

  // Load saved themes on mount and whenever they change
  useEffect(() => {
    loadSavedThemes();
    
    // Apply theme to document element
    const html = document.documentElement;
    html.style.transition = 'background-color 0.3s ease, color 0.3s ease';
    
    // Force browser repaint to apply theme
    html.offsetHeight;
  }, []);
  
  // Watch for theme changes in localStorage
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'global-theme' || e.key === 'box-theme') {
        loadSavedThemes();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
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

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-slate-900 to-black">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 text-cyan-400 animate-spin" />
          <p className="text-white/60">Loading AutoRAY...</p>
        </div>
        <Toaster />
      </div>
    );
  }

  if (!isAuthenticated) {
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
              <div className="flex flex-col flex-1">
                <nav className="w-full px-8 py-4 flex items-center justify-between backdrop-blur-2xl bg-white/5 border-b border-white/10 shadow-[0_0_25px_rgba(0,0,0,0.25)] sticky top-0 z-50">
                  {/* LEFT GROUP — AUTOMOTIVE TOOLS */}
                  <div className="flex items-center gap-3">
                    <SidebarTrigger data-testid="button-sidebar-toggle" className="text-white/60 hover:text-white" />
                    <button className="nav-pill" data-testid="button-find-mechanics" onClick={() => navigate("/explore/mechanics")}>Find Mechanics</button>
                    <div className="w-px h-5 bg-white/15 rounded-full"></div>
                    <button className="nav-pill" data-testid="button-parts-finder" onClick={() => navigate("/explore/parts")}>Parts Finder</button>
                    <div className="w-px h-5 bg-white/15 rounded-full"></div>
                    <button className="nav-pill" data-testid="button-car-finder" onClick={() => navigate("/explore/cars")}>Car Finder</button>
                  </div>

                  {/* CENTER DIVIDER */}
                  <div className="w-px h-6 bg-white/20 rounded-full"></div>

                  {/* RIGHT GROUP — VIZO + USER CONTROLS */}
                  <div className="flex items-center gap-6">
                    {/* VIZO BUTTON — PREMIUM & GLOWING */}
                    <button
                      onClick={() => navigate("/vizo")}
                      className="px-7 py-2.5 rounded-full text-white text-sm font-medium backdrop-blur-xl bg-white/10 border border-white/20 shadow-[0_0_18px_rgba(0,200,255,0.45)] hover:shadow-[0_0_25px_rgba(0,200,255,0.75)] hover:bg-white/20 transition-all"
                      data-testid="button-vizo"
                    >
                      Vizo
                    </button>

                    {/* NOTIFICATIONS */}
                    <NotificationBell />

                    {/* THEME CHANGER BUTTON */}
                    <CombinedThemeSettings />

                    {/* SETTINGS */}
                    <button className="icon-btn" data-testid="button-settings" onClick={() => navigate("/settings")}>
                      <SettingsIcon className="w-5 h-5" />
                    </button>
                  </div>
                </nav>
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
