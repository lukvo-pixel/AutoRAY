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
import { ThemeDropdown } from "@/components/ThemeDropdown";
import { FloatingChat } from "@/components/floating-chat";
import { ExploreNav } from "@/components/explore-nav";
import { CommentsProvider } from "@/contexts/comments-context";
import { RecommendationProvider } from "@/contexts/recommendation-context";
import { MechanicProvider } from "@/contexts/mechanic-context";
import { NotificationProvider } from "@/contexts/notification-context";
import { NotificationContainer } from "@/components/notification-container";
import { ThemeProvider } from "@/theme/ThemeProvider";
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
    background: #FF00FF;
  }

  .theme-color[data-theme="lime"] {
    background: #00FF00;
  }

  .navbar-brand {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .navbar-brand-logo {
    width: 32px;
    height: 32px;
    border-radius: 8px;
    border: 2px solid var(--accent, #00E5FF);
    object-fit: cover;
  }

  .navbar-brand-text {
    font-size: 16px;
    font-weight: 600;
    color: rgba(255,255,255,0.92);
  }

  .navbar-brand-subtitle {
    font-size: 12px;
    color: rgba(255,255,255,0.5);
    margin-left: 4px;
  }
`;

// Lazy load pages
const Dashboard = lazy(() => import("@/pages/dashboard"));
const Chat = lazy(() => import("@/pages/chat"));
const MechanicMessages = lazy(() => import("@/pages/mechanic-messages"));
const MechanicDashboard = lazy(() => import("@/pages/mechanic-dashboard"));
const AIAssistant = lazy(() => import("@/pages/ai-assistant"));
const Vizo = lazy(() => import("@/pages/vizo"));
const Profile = lazy(() => import("@/pages/profile"));
const ServiceCatalog = lazy(() =>
  import("@/pages/service-catalog").then((m) => ({ default: m.default }))
);

function Router() {
  return (
    <AnimatePresence mode="wait">
      <Switch>
        <Route path="/" component={Landing} />
        <Route path="/privacy" component={PrivacyPolicy} />
        <Route path="/terms" component={TermsOfService} />
        <Route path="/dashboard">
          {() => (
            <Suspense
              fallback={
                <div className="flex h-full w-full items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                </div>
              }
            >
              <PageTransition>
                <Dashboard />
              </PageTransition>
            </Suspense>
          )}
        </Route>
        <Route path="/chat/:conversationId">
          {() => (
            <Suspense
              fallback={
                <div className="flex h-full w-full items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                </div>
              }
            >
              <PageTransition>
                <Chat />
              </PageTransition>
            </Suspense>
          )}
        </Route>
        <Route path="/messages">
          {() => (
            <Suspense
              fallback={
                <div className="flex h-full w-full items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                </div>
              }
            >
              <PageTransition>
                <Chat />
              </PageTransition>
            </Suspense>
          )}
        </Route>
        <Route path="/mechanic/messages">
          {() => (
            <Suspense
              fallback={
                <div className="flex h-full w-full items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                </div>
              }
            >
              <PageTransition>
                <MechanicMessages />
              </PageTransition>
            </Suspense>
          )}
        </Route>
        <Route path="/mechanic/dashboard">
          {() => (
            <Suspense
              fallback={
                <div className="flex h-full w-full items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                </div>
              }
            >
              <PageTransition>
                <MechanicDashboard />
              </PageTransition>
            </Suspense>
          )}
        </Route>
        <Route path="/ai-assistant">
          {() => (
            <Suspense
              fallback={
                <div className="flex h-full w-full items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                </div>
              }
            >
              <PageTransition>
                <AIAssistant />
              </PageTransition>
            </Suspense>
          )}
        </Route>
        <Route path="/vizo">
          {() => (
            <Suspense
              fallback={
                <div className="flex h-full w-full items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                </div>
              }
            >
              <PageTransition>
                <Vizo />
              </PageTransition>
            </Suspense>
          )}
        </Route>
        <Route path="/profile">
          {() => (
            <Suspense
              fallback={
                <div className="flex h-full w-full items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                </div>
              }
            >
              <PageTransition>
                <Profile />
              </PageTransition>
            </Suspense>
          )}
        </Route>
        <Route path="/services">
          {() => (
            <Suspense
              fallback={
                <div className="flex h-full w-full items-center justify-center">
                  <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                </div>
              }
            >
              <PageTransition>
                <ServiceCatalog />
              </PageTransition>
            </Suspense>
          )}
        </Route>
        <Route component={NotFound} />
      </Switch>
    </AnimatePresence>
  );
}

function AppContent() {
  const [backgroundTheme, setBackgroundTheme] = useState("gradient");
  const [accentColor, setAccentColor] = useState("cyberpunk");
  const [colorMode, setColorMode] = useState<"light" | "dark">("dark");
  const { isLoading, isAuthenticated } = useAuth();

  // SSE listener for real-time prediction updates (continues even when tab changes)
  usePredictionSSE(isAuthenticated);

  // Apply color mode to document with proper scoping
  useEffect(() => {
    if (typeof document !== "undefined") {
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
                      <div className="flex items-center gap-4">
                        <SidebarTrigger
                          data-testid="button-sidebar-toggle"
                          className="navbar-icon"
                        />
                        <div className="navbar-brand">
                          <img
                            src="/assets/evosync.png"
                            alt="EvoSync"
                            className="navbar-brand-logo"
                          />
                          <div className="flex items-baseline">
                            <span className="navbar-brand-text">AutoRAY</span>
                            <span className="navbar-brand-subtitle">EvoSync</span>
                          </div>
                        </div>
                        <ExploreNav />
                      </div>
                      <div className="navbar-user ml-auto flex items-center gap-3">
                        <ThemeDropdown />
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
                            document.documentElement.classList.remove(
                              "theme-cyberpunk",
                              "theme-ocean",
                              "theme-sunset",
                              "theme-matrix",
                              "theme-purple"
                            );
                            document.documentElement.classList.add(
                              `theme-${color}`
                            );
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
        <ThemeProvider>
          <AppContent />
        </ThemeProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
