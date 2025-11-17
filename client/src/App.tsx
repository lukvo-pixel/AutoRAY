import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageSelector } from "@/components/language-selector";
import { FloatingChat } from "@/components/floating-chat";
import { useAuth } from "@/hooks/useAuth";
import { PartsSearchHeader } from "@/components/parts-search-header";
import { PageTransition } from "@/components/page-transition";
import { AnimatePresence } from "framer-motion";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Dashboard from "@/pages/dashboard";
import Vehicles from "@/pages/vehicles";
import VehicleForm from "@/pages/vehicle-form";
import MaintenanceForm from "@/pages/maintenance-form";
import ServiceHistory from "@/pages/service-history";
import AIAssistant from "@/pages/ai-assistant";
import ImportMaintenance from "@/pages/import-maintenance";
import PartsFinder from "@/pages/parts-finder";
import InternationalParts from "@/pages/international-parts";
import CarHologram from "@/pages/car-hologram";
import CarFinder from "@/pages/car-finder";
import Payment from "@/pages/payment";
import Profile from "@/pages/profile";
import Reels from "@/pages/reels";
import PrivacyPolicy from "@/pages/privacy-policy";
import TermsOfService from "@/pages/terms-of-service";
import "@/i18n/config";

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
        <Switch>
          {/* Public routes */}
          <Route path="/parts-finder" component={withTransition(PartsFinder)} />
          <Route path="/international-parts" component={withTransition(InternationalParts)} />
          <Route path="/car-finder" component={withTransition(CarFinder)} />
          <Route path="/car-hologram" component={withTransition(CarHologram)} />
          <Route path="/reels" component={Reels} />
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
              <Route path="/maintenance/new" component={withTransition(MaintenanceForm)} />
              <Route path="/maintenance/import" component={withTransition(ImportMaintenance)} />
              <Route path="/history" component={withTransition(ServiceHistory)} />
              <Route path="/ai-assistant" component={withTransition(AIAssistant)} />
              <Route path="/payment" component={withTransition(Payment)} />
              <Route path="/profile" component={withTransition(Profile)} />
            </>
          )}
          <Route component={withTransition(NotFound)} />
        </Switch>
      </AnimatePresence>
    </div>
  );
}

function AppContent() {
  const { isAuthenticated, isLoading } = useAuth();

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
      <SidebarProvider style={style as React.CSSProperties}>
        <div className="flex h-screen w-full">
          <AppSidebar />
          <div className="flex flex-col flex-1 overflow-hidden">
            <header className="flex items-center justify-between gap-4 p-4 border-b bg-background">
              <SidebarTrigger data-testid="button-sidebar-toggle" />
              <div className="flex-1 flex justify-center">
                <PartsSearchHeader />
              </div>
              <div className="flex items-center gap-2">
                <LanguageSelector />
                <ThemeToggle />
              </div>
            </header>
            <main className="flex-1 overflow-auto p-8">
              <Router />
            </main>
          </div>
        </div>
        <Toaster />
      </SidebarProvider>
      <FloatingChat />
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
