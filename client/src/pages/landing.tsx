import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Car, Wrench, History, BarChart3, CheckCircle2, Zap, Sparkles, Brain, Shield, Crown, Gem, TrendingUp, Clock, DollarSign, AlertTriangle, Lightbulb, MessageSquare, Gauge, Calendar, FileText, HelpCircle, Send, ChevronDown, ShoppingCart, MapPin } from "lucide-react";
import heroImage from "@assets/generated_images/Futuristic_automotive_AI_hero_22ca773e.png";
import vehicleImage from "@assets/generated_images/Vehicle_holographic_diagnostic_view_9cc3e82b.png";
import carStockImage from "@assets/stock_images/modern_luxury_car_se_a65009cf.jpg";
import { motion, useScroll, useTransform, useInView } from "framer-motion";
import { useRef, useEffect, useState } from "react";

// Particle component for ambient field
function AmbientParticles() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {[...Array(30)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-0.5 h-0.5 bg-cyan-400 rounded-full"
          initial={{
            x: Math.random() * 500 - 250,
            y: Math.random() * 500 - 250,
            opacity: Math.random() * 0.4 + 0.1,
          }}
          animate={{
            x: [null, Math.random() * 200 - 100],
            y: [null, Math.random() * 200 - 100],
            opacity: [null, Math.random() * 0.2],
          }}
          transition={{
            duration: Math.random() * 8 + 6,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{ filter: 'blur(0.5px)' }}
        />
      ))}
    </div>
  );
}

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  const handleExploreFeatures = () => {
    const featuresSection = document.getElementById('features-section');
    if (featuresSection) {
      featuresSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleTalkToEvoSync = () => {
    // For now, always redirect to login/signup
    // The backend will handle redirecting authenticated users appropriately
    window.location.href = "/api/login";
  };

  const handleSeeDemo = () => {
    const evoSyncSection = document.getElementById('evosync-section');
    if (evoSyncSection) {
      evoSyncSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"]
  });

  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 0.8]);

  const features = [
    {
      icon: Brain,
      title: "EvoSync AI Copilot",
      description: "Your vehicle's intelligent brain.",
      bullets: ["Predicts failures", "Learns patterns", "Expert guidance"],
      gradientClass: "bg-gradient-to-br from-accent/20 to-accent/5",
    },
    {
      icon: Wrench,
      title: "Smart Parts Finder",
      description: "Instant best-price match.",
      bullets: ["9+ retailers", "Real-time pricing", "AI recommendations"],
      gradientClass: "bg-gradient-to-br from-primary/20 to-primary/5",
    },
    {
      icon: TrendingUp,
      title: "Cost Intelligence",
      description: "See where your money goes.",
      bullets: ["Spending tracking", "Local vs dealer savings", "Smart suggestions"],
      gradientClass: "bg-gradient-to-br from-secondary/20 to-secondary/5",
    },
    {
      icon: History,
      title: "Complete Service History",
      description: "Everything in one place.",
      bullets: ["Auto-logging", "Photo receipts", "VIN lookup"],
      gradientClass: "bg-gradient-to-br from-chart-2/20 to-chart-2/5",
    },
  ];

  // Animated section component with Apple-style easing
  const AnimatedSection = ({ children, delay = 0 }: { children: React.ReactNode; delay?: number }) => {
    const ref = useRef(null);
    const isInView = useInView(ref, { once: true, margin: "-100px" });

    return (
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 30 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
        transition={{ duration: 0.8, delay, ease: [0.4, 0, 0.2, 1] }}
      >
        {children}
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section - Cluely Style with Original Content */}
      <div ref={heroRef} className="relative overflow-hidden min-h-screen flex flex-col bg-black">
        {/* Soft Gradient Background with Grid */}
        <div className="absolute inset-0 bg-gradient-to-b from-black via-gray-900 to-black" />
        <div className="absolute inset-0 opacity-10" style={{
          backgroundImage: `linear-gradient(rgba(0, 212, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 212, 255, 0.1) 1px, transparent 1px)`,
          backgroundSize: '50px 50px',
        }} />
        
        {/* Subtle gradient orbs for depth */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-accent/10 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl" />
        </div>

        {/* Hero Content - Centered Vertical Layout */}
        <motion.div 
          className="relative z-10 flex-1 flex items-center justify-center px-6 py-24"
          style={{ opacity, scale }}
        >
          <div className="max-w-5xl mx-auto text-center space-y-12">
            {/* Top Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary/10 backdrop-blur-md border border-primary/20">
                <Sparkles className="h-5 w-5 text-primary animate-pulse" />
                <span className="text-sm font-semibold text-primary tracking-wide">POWERED BY ARTIFICIAL INTELLIGENCE</span>
              </div>
            </motion.div>

            {/* Main Headline - Centered */}
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
              className="text-5xl md:text-7xl font-bold tracking-tight leading-tight drop-shadow-[0_0_30px_rgba(162,89,255,0.5)]"
            >
              <span className="text-foreground">The Future of </span>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 via-primary to-purple-500 drop-shadow-[0_0_30px_rgba(162,89,255,0.8)] animate-pulse">
                Vehicle Maintenance
              </span>
            </motion.h1>

            {/* Subtitle - Centered */}
            <motion.p
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
              className="text-xl md:text-2xl text-foreground/70 leading-relaxed font-light max-w-3xl mx-auto"
            >
              Your AI copilot that keeps your vehicle healthy and saves you money.
            </motion.p>

            {/* Car Image - Enhanced with Hologram Effects */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.0, delay: 0.8, ease: [0.4, 0, 0.2, 1] }}
              className="flex justify-center py-8"
            >
              <div className="relative w-fit">
                {/* Particle Field Background */}
                <AmbientParticles />

                {/* Animated Glow Effect with Light Sweep */}
                <motion.div
                  className="absolute inset-0 bg-gradient-to-r from-cyan-500/35 via-purple-500/25 to-cyan-500/35 blur-3xl rounded-full scale-125"
                  animate={{
                    backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
                  }}
                  transition={{
                    duration: 6,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  style={{
                    backgroundSize: '200% 200%',
                  }}
                />
                
                {/* Neon Frame Container */}
                <div className="relative rounded-3xl overflow-hidden p-8 bg-black/60 backdrop-blur-sm">
                  {/* Animated Neon Border */}
                  <motion.div
                    className="absolute inset-0 rounded-3xl pointer-events-none"
                    style={{
                      background: 'linear-gradient(90deg, transparent, rgba(0, 212, 255, 0.8), transparent)',
                      backgroundSize: '200% 100%',
                    }}
                    animate={{
                      backgroundPosition: ['200% 0', '-200% 0'],
                    }}
                    transition={{
                      duration: 6,
                      repeat: Infinity,
                      ease: 'linear',
                    }}
                  />
                  
                  {/* Glow border effect */}
                  <div className="absolute inset-0 rounded-3xl border-2 border-cyan-500/50 shadow-2xl shadow-cyan-500/50" />
                  <div className="absolute inset-0 rounded-3xl border border-purple-500/30" />

                  {/* Hologram Scan Line */}
                  <motion.div
                    className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyan-400 to-transparent"
                    animate={{
                      top: ['0%', '100%'],
                    }}
                    transition={{
                      duration: 5,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    style={{
                      boxShadow: '0 0 10px rgba(0, 212, 255, 0.8)',
                      zIndex: 10,
                    }}
                  />
                  
                  {/* Floating Glass Video */}
                  <div className="floating-video relative z-5">
                    <video
                      src="/Car_Donuts_in_Gentle_Rain.mp4"
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="w-full h-auto object-contain rounded-2xl"
                    />
                  </div>
                </div>

                {/* Floating Data Overlays */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.2 }}
                  className="absolute -top-10 -right-10 z-20"
                >
                  <motion.div
                    animate={{ y: [-4, 4, -4] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                    className="bg-gradient-to-br from-cyan-500/20 to-purple-500/10 backdrop-blur-xl rounded-2xl border border-cyan-500/30 p-4 shadow-lg shadow-cyan-500/20"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <div className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
                      <div className="text-xs font-semibold text-cyan-300">Engine Health</div>
                    </div>
                    <div className="text-lg font-bold text-white">92%</div>
                  </motion.div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.3 }}
                  className="absolute -bottom-10 -right-6 z-20"
                >
                  <motion.div
                    animate={{ y: [-4, 4, -4] }}
                    transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
                    className="bg-gradient-to-br from-purple-500/20 to-pink-500/10 backdrop-blur-xl rounded-2xl border border-purple-500/30 p-4 shadow-lg shadow-purple-500/20 max-w-xs"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <Clock className="h-3 w-3 text-purple-300" />
                      <div className="text-xs font-semibold text-purple-300">Next Service</div>
                    </div>
                    <div className="text-lg font-bold text-white">2,400 miles</div>
                  </motion.div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.4 }}
                  className="absolute -bottom-4 -left-16 z-20"
                >
                  <motion.div
                    animate={{ y: [-4, 4, -4] }}
                    transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                    className="bg-gradient-to-br from-blue-500/20 to-cyan-500/10 backdrop-blur-xl rounded-2xl border border-blue-500/30 p-4 shadow-lg shadow-blue-500/20"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <Sparkles className="h-3 w-3 text-blue-300" />
                      <div className="text-xs font-semibold text-blue-300">AI Monitoring</div>
                    </div>
                    <div className="text-sm font-bold text-white">Active</div>
                  </motion.div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.5 }}
                  className="absolute top-1/2 -right-28 z-20"
                >
                  <motion.div
                    animate={{ y: [-4, 4, -4] }}
                    transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
                    className="bg-gradient-to-br from-green-500/20 to-emerald-500/10 backdrop-blur-xl rounded-2xl border border-green-500/30 p-4 shadow-lg shadow-green-500/20"
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <DollarSign className="h-3 w-3 text-green-300" />
                      <div className="text-xs font-semibold text-green-300">Cost Savings</div>
                    </div>
                    <div className="text-lg font-bold text-white">$780/year</div>
                  </motion.div>
                </motion.div>
              </div>
            </motion.div>

            {/* CTA Buttons - Centered with Glow */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.0 }}
              className="flex flex-col sm:flex-row gap-4 justify-center pt-4"
            >
              <Button
                size="lg"
                onClick={handleLogin}
                className="text-lg px-12 h-16 bg-primary hover:bg-primary/90 text-white font-semibold rounded-full shadow-xl shadow-primary/30"
                data-testid="button-login"
              >
                <Zap className="mr-2 h-6 w-6" />
                Start Free
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={handleExploreFeatures}
                className="text-lg px-12 h-16 backdrop-blur-md border-2 border-primary/30 font-semibold rounded-full hover:bg-primary/10"
                data-testid="button-learn-more"
              >
                Explore Features
              </Button>
            </motion.div>

            {/* Trust Line */}
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 1.2 }}
              className="text-sm text-muted-foreground"
            >
              By signing up, you agree to our{" "}
              <a href="/terms-of-service" className="text-primary hover:underline" data-testid="link-terms">
                Terms of Service
              </a>
              {" "}and{" "}
              <a href="/privacy-policy" className="text-primary hover:underline" data-testid="link-privacy">
                Privacy Policy
              </a>
            </motion.p>
          </div>
        </motion.div>

        {/* Floating UI Card - Bottom Center (Cluely-style) */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1.4 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20"
        >
          <div className="bg-card/95 backdrop-blur-xl rounded-3xl shadow-2xl shadow-primary/20 p-6 border-2 border-primary/20 max-w-md">
            <div className="flex items-start gap-4">
              <div className="p-3 rounded-2xl bg-gradient-to-br from-primary to-accent flex-shrink-0">
                <Brain className="h-6 w-6 text-white" />
              </div>
              <div className="flex-1">
                <div className="text-sm font-semibold text-foreground mb-1">AI-Powered Insights</div>
                <div className="text-xs text-muted-foreground mb-3">EvoSync analyzes your vehicle's patterns and predicts maintenance needs before issues arise</div>
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse shadow-lg shadow-green-500/50" />
                  <span className="text-xs font-medium text-foreground">Online & Monitoring</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Side Floating Cards for Visual Interest */}
        <motion.div
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, delay: 1.6 }}
          className="absolute top-1/2 left-8 md:left-16 z-20 hidden lg:block"
        >
          <div className="bg-card/90 backdrop-blur-xl rounded-2xl shadow-xl shadow-accent/10 p-5 border border-accent/20 max-w-xs">
            <div className="flex items-center gap-3">
              <Gauge className="h-5 w-5 text-accent" />
              <div>
                <div className="text-xs font-semibold text-foreground">Next Service</div>
                <div className="text-xs text-muted-foreground">2,400 miles away</div>
              </div>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 1, delay: 1.8 }}
          className="absolute top-1/3 right-8 md:right-16 z-20 hidden lg:block"
        >
          <div className="bg-card/90 backdrop-blur-xl rounded-2xl shadow-xl shadow-primary/10 p-5 border border-primary/20">
            <div className="flex items-center gap-3 mb-2">
              <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse shadow-lg shadow-green-500/50" />
              <div className="text-xs font-semibold text-foreground">System Active</div>
            </div>
            <div className="text-xs text-muted-foreground">3 vehicles monitored</div>
          </div>
        </motion.div>
      </div>

      {/* Features Grid - Premium Animations with Depth */}
      <div id="features-section" className="container mx-auto px-6 py-32 relative">
        <AnimatedSection>
          <div className="text-center mb-20 max-w-4xl mx-auto">
            {/* Animated holographic grid background */}
            <div className="relative mb-8">
              <motion.div
                animate={{
                  opacity: [0.3, 0.6, 0.3],
                }}
                transition={{ duration: 4, repeat: Infinity }}
                className="absolute inset-0 -z-10 opacity-0"
                style={{
                  backgroundImage: `linear-gradient(45deg, rgba(0, 212, 255, 0.1) 1px, transparent 1px), linear-gradient(-45deg, rgba(0, 212, 255, 0.1) 1px, transparent 1px)`,
                  backgroundSize: '40px 40px',
                }}
              />

              <motion.div
                initial={{ scale: 0.9 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-primary/20 bg-primary/5 backdrop-blur-md mb-8"
              >
                <Shield className="h-5 w-5 text-primary" />
                <span className="text-sm font-semibold tracking-wide text-primary">NEXT-GEN FEATURES</span>
              </motion.div>
            </div>

            <h2 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Intelligent Vehicle Care,</span>
              <br />
              Fully Automated.
            </h2>
            <p className="text-foreground/60 text-xl max-w-2xl mx-auto leading-relaxed">
              EvoSync predicts issues, finds the best parts, tracks repairs, and keeps every vehicle running at peak performance—automatically.
            </p>
          </div>

          {/* Animated glowing gradient background behind cards */}
          <motion.div
            className="absolute inset-0 pointer-events-none -z-10 top-1/4"
            style={{
              background: `radial-gradient(ellipse 1000px 600px at 50% 50%, rgba(0, 212, 255, 0.12) 0%, rgba(179, 102, 255, 0.08) 40%, transparent 100%)`,
            }}
            animate={{
              y: [0, 20, 0],
            }}
            transition={{
              duration: 6,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto relative">
            {/* Floating UI Chips */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2, duration: 0.6 }}
              className="absolute -top-20 left-4 md:left-12 z-20"
            >
              <div className="bg-card/95 backdrop-blur-xl rounded-full shadow-xl shadow-primary/10 px-5 py-2.5 border border-primary/20 flex items-center gap-2">
                <div className="h-2 w-2 rounded-full bg-accent animate-pulse" />
                <span className="text-xs font-semibold text-foreground">Engine Health 92%</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3, duration: 0.6 }}
              className="absolute top-1/2 -right-32 z-20 hidden lg:block"
            >
              <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="bg-card/95 backdrop-blur-xl rounded-2xl shadow-xl shadow-accent/10 px-6 py-3 border border-accent/20"
              >
                <div className="flex items-center gap-2 mb-1">
                  <Gauge className="h-4 w-4 text-accent" />
                  <span className="text-xs font-bold text-foreground">Next Service</span>
                </div>
                <div className="text-sm font-bold text-accent">2,400 miles</div>
              </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4, duration: 0.6 }}
              className="absolute -bottom-24 left-1/2 -translate-x-1/2 z-20"
            >
              <motion.div
                animate={{ y: [0, 8, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
                className="bg-card/95 backdrop-blur-xl rounded-full shadow-xl shadow-primary/10 px-5 py-2.5 border border-primary/20 flex items-center gap-2"
              >
                <DollarSign className="h-4 w-4 text-primary" />
                <span className="text-xs font-semibold text-foreground">Save $780/year</span>
              </motion.div>
            </motion.div>

            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 40, scale: 0.85 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ delay: index * 0.15, duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
                whileHover={{ y: -8 }}
                style={{
                  y: useTransform(() => {
                    try {
                      return 0;
                    } catch {
                      return 0;
                    }
                  }),
                }}
              >
                <Card className="glass relative overflow-hidden group h-full border border-primary/10 transition-all duration-300 hover:border-primary/40">
                  {/* Animated neon glow on hover */}
                  <motion.div
                    className="absolute inset-0 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                    style={{
                      boxShadow: "inset 0 0 20px rgba(0, 212, 255, 0.3), 0 0 20px rgba(0, 212, 255, 0.2)",
                    }}
                    animate={{ boxShadow: "inset 0 0 20px rgba(0, 212, 255, 0.4), 0 0 30px rgba(0, 212, 255, 0.3)" }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />

                  {/* Soft gradient glow under card */}
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-32 bg-gradient-to-t from-primary/10 to-transparent blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />

                  <div className="absolute inset-0 bg-gradient-to-br from-primary/0 to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  
                  <CardHeader className="relative z-10 text-center pb-4">
                    <motion.div
                      className="mb-4 mx-auto p-4 rounded-2xl bg-primary/10 w-fit group-hover:bg-primary/20 transition-colors"
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
                      whileHover={{ scale: 1.15 }}
                    >
                      <feature.icon className="h-8 w-8 text-primary" />
                    </motion.div>
                    <CardTitle className="text-xl font-bold">{feature.title}</CardTitle>
                  </CardHeader>
                  
                  <CardContent className="relative z-10">
                    <CardDescription className="text-base font-semibold text-accent mb-4">
                      {feature.description}
                    </CardDescription>
                    <ul className="space-y-2">
                      {feature.bullets?.map((bullet, i) => (
                        <li key={i} className="flex items-center gap-2 text-xs text-foreground/70">
                          <div className="h-1 w-1 rounded-full bg-primary flex-shrink-0" />
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </AnimatedSection>
      </div>

      {/* EvoSync Section - Cluely Style */}
      <div id="evosync-section" className="container mx-auto px-6 py-32">
        <AnimatedSection>
          <div className="max-w-6xl mx-auto">
            {/* Centered Header */}
            <div className="text-center mb-16">
              <motion.div
                initial={{ scale: 0.9 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-accent/20 bg-accent/5 backdrop-blur-md mb-8"
              >
                <Brain className="h-5 w-5 text-accent animate-pulse" />
                <span className="text-sm font-semibold text-accent tracking-wide">EVOSYNC ASSISTANT</span>
              </motion.div>
              
              <h2 className="text-5xl md:text-6xl font-bold leading-tight mb-6">
                Meet <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-purple-500">EvoSync</span>
                <br />
                <span className="text-2xl md:text-3xl text-foreground/60 font-light">Your Automotive Copilot</span>
              </h2>
              
              <p className="text-xl text-foreground/60 leading-relaxed max-w-3xl mx-auto mb-4">
                The AI that monitors your vehicle, predicts failures, and handles maintenance so you don't have to.
              </p>
              <p className="text-lg text-accent font-light italic">
                Always watching. Always learning. Always protecting your drive.
              </p>
            </div>

            {/* How EvoSync Works */}
            <div className="mb-20">
              <h3 className="text-3xl md:text-4xl font-bold text-center mb-16">How EvoSync Works</h3>
              
              <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                {[
                  {
                    step: "1",
                    title: "Monitor",
                    desc: "AI tracks your vehicle health in real time.",
                    icon: Gauge
                  },
                  {
                    step: "2",
                    title: "Predict",
                    desc: "Identifies failures before they happen.",
                    icon: AlertTriangle
                  },
                  {
                    step: "3",
                    title: "Save",
                    desc: "Finds the best parts and service instantly.",
                    icon: DollarSign
                  },
                ].map((item, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-100px" }}
                    transition={{ duration: 0.6, delay: i * 0.1, ease: [0.4, 0, 0.2, 1] }}
                    className="flex flex-col items-center text-center p-8 rounded-2xl border border-primary/10 bg-gradient-to-br from-primary/5 to-background hover-elevate"
                  >
                    <div className="mb-4 p-3 rounded-xl bg-primary/10">
                      <item.icon className="h-8 w-8 text-primary" />
                    </div>
                    <div className="text-sm font-bold text-primary mb-2">Step {item.step}</div>
                    <h4 className="text-xl font-bold mb-3">{item.title}</h4>
                    <p className="text-sm text-foreground/60 leading-relaxed">{item.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Feature Grid */}
            <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
              {[
                {
                  icon: AlertTriangle,
                  title: "Predictive Maintenance",
                  desc: "Cost estimates with time & mileage intervals. Risk levels for each component. AI predicts failures before they happen.",
                  bullets: ["Cost estimates", "Time + mileage intervals", "Risk levels"]
                },
                {
                  icon: MessageSquare,
                  title: "Natural Conversations",
                  desc: "Ask questions in plain English and get expert-level answers. Multi-turn dialogue with context awareness.",
                  bullets: ["Plain language", "Expert answers", "Context aware"]
                },
                {
                  icon: TrendingUp,
                  title: "Cost Intelligence",
                  desc: "Tracks spending across all vehicles. Finds cheaper parts and dealers. Local vs dealer comparison with savings.",
                  bullets: ["Spend tracking", "Part finder", "Dealer comparison"]
                },
                {
                  icon: Lightbulb,
                  title: "Smart Bundles",
                  desc: "Groups services within 1,000 miles/2 months. 15% local discount, 7% dealer savings. Bundles save $$$.",
                  bullets: ["Service bundling", "15% local savings", "7% dealer discounts"]
                },
              ].map((feature, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.6, delay: i * 0.1, ease: [0.4, 0, 0.2, 1] }}
                  className="flex items-start gap-4 p-6 rounded-2xl bg-accent/5 border border-accent/10 hover-elevate group"
                >
                  <div className="p-3 rounded-xl bg-accent/10 group-hover:bg-accent/20 transition-colors flex-shrink-0">
                    <feature.icon className="h-6 w-6 text-accent" />
                  </div>
                  <div className="text-left flex-1">
                    <h3 className="font-bold text-base mb-2">{feature.title}</h3>
                    <p className="text-sm text-foreground/60 mb-3">{feature.desc}</p>
                    <ul className="space-y-1">
                      {feature.bullets?.map((bullet, j) => (
                        <li key={j} className="flex items-center gap-2 text-xs text-foreground/70">
                          <div className="h-0.5 w-0.5 rounded-full bg-accent flex-shrink-0" />
                          {bullet}
                        </li>
                      ))}
                    </ul>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mt-12">
              <Button
                size="lg"
                className="glow-accent h-14 px-8 font-semibold"
                onClick={handleTalkToEvoSync}
                data-testid="button-talk-to-evosync"
              >
                <Brain className="mr-2 h-5 w-5" />
                Talk to EvoSync
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={handleSeeDemo}
                className="h-14 px-8 font-semibold border-2"
                data-testid="button-see-demo"
              >
                See Demo
              </Button>
            </div>
          </div>
        </AnimatedSection>
      </div>

      {/* Benefits Section */}
      <div className="container mx-auto px-6 py-40">
        <AnimatedSection>
          <div className="text-center mb-20 max-w-4xl mx-auto">
            <motion.div
              initial={{ scale: 0.9 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-primary/20 bg-primary/5 backdrop-blur-md mb-8"
            >
              <CheckCircle2 className="h-5 w-5 text-primary" />
              <span className="text-sm font-semibold tracking-wide text-primary">COMPREHENSIVE PLATFORM</span>
            </motion.div>
            <h2 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
              Why Choose AutoRAY?
            </h2>
            <p className="text-xl text-foreground/60 leading-relaxed max-w-2xl mx-auto">
              The most advanced vehicle maintenance platform ever built
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {[
              { text: "Unlimited vehicle tracking", icon: Car },
              { text: "AI-powered predictions", icon: Brain },
              { text: "Never miss maintenance", icon: Calendar },
              { text: "Real-time cost tracking", icon: DollarSign },
              { text: "Multi-marketplace search", icon: TrendingUp },
              { text: "Complete service history", icon: History },
              { text: "Intelligent reminders", icon: Clock },
              { text: "3D holographic views", icon: Gem },
              { text: "Secure data storage", icon: Shield },
            ].map((benefit, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6, delay: index * 0.05, ease: [0.4, 0, 0.2, 1] }}
                className="flex items-start gap-3 p-5 rounded-2xl border border-primary/10 bg-primary/5 hover-elevate group"
              >
                <div className="p-2.5 rounded-xl bg-primary/10 group-hover:bg-primary/20 transition-colors flex-shrink-0">
                  <benefit.icon className="h-5 w-5 text-primary" />
                </div>
                <span className="text-base font-medium">{benefit.text}</span>
              </motion.div>
            ))}
          </div>
        </AnimatedSection>
      </div>

      {/* Mechanic Marketplace Section */}
      <div className="container mx-auto px-6 py-40 relative">
        <AnimatedSection>
          <div className="text-center mb-20 max-w-4xl mx-auto">
            <motion.div
              initial={{ scale: 0.9 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-primary/20 bg-primary/5 backdrop-blur-md mb-8"
            >
              <ShoppingCart className="h-5 w-5 text-primary" />
              <span className="text-sm font-semibold tracking-wide text-primary">MECHANIC MARKETPLACE</span>
            </motion.div>
            <h2 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
              Find the Best <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Parts & Mechanics</span> Near You
            </h2>
            <p className="text-xl text-foreground/60 leading-relaxed max-w-2xl mx-auto">
              Compare prices, availability, ratings, and delivery across 9 major retailers—instantly.
            </p>
          </div>

          {/* Marketplace Logo Grid */}
          <div className="grid grid-cols-3 md:grid-cols-5 gap-6 max-w-6xl mx-auto mb-20">
            {[
              { name: "AutoZone" },
              { name: "O'Reilly" },
              { name: "Amazon" },
              { name: "RockAuto" },
              { name: "NAPA" },
              { name: "Advance Auto" },
              { name: "OfferUp" },
              { name: "Walmart" },
              { name: "eBay" }
            ].map((retailer, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ delay: i * 0.06, duration: 0.5 }}
                className="flex items-center justify-center p-4 rounded-2xl border border-primary/10 bg-primary/5 hover-elevate"
              >
                <span className="font-semibold text-foreground/80">{retailer.name}</span>
              </motion.div>
            ))}
          </div>

          {/* Feature Cards */}
          <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto mb-16">
            {[
              {
                icon: TrendingUp,
                title: "AI Price Comparison",
                desc: "Find the best deal across all retailers instantly."
              },
              {
                icon: MapPin,
                title: "Local Availability",
                desc: "See nearby stores with stock in real-time."
              },
              {
                icon: Clock,
                title: "Delivery & Pickup Options",
                desc: "Choose the fastest or cheapest fulfillment."
              }
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30, scale: 0.85 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ delay: i * 0.12, duration: 0.6 }}
                whileHover={{ y: -4 }}
              >
                <Card className="h-full border border-primary/10 hover:border-primary/40 transition-colors bg-gradient-to-br from-primary/5 to-background">
                  <CardHeader>
                    <div className="mb-3 p-3 rounded-xl bg-primary/10 w-fit">
                      <feature.icon className="h-6 w-6 text-primary" />
                    </div>
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-foreground/60">{feature.desc}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Example Price Comparison Card */}
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.9 }}
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="max-w-2xl mx-auto"
          >
            <Card className="border border-accent/20 bg-gradient-to-br from-background via-background/95 to-background/90 overflow-hidden">
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" style={{
                background: `radial-gradient(circle at 100% 100%, rgba(0, 212, 255, 0.1) 0%, transparent 70%)`
              }} />
              
              <CardHeader className="relative z-10 pb-4">
                <div className="flex items-center gap-2 mb-3">
                  <Wrench className="h-5 w-5 text-accent" />
                  <CardTitle>Brake Pads – Best Match</CardTitle>
                </div>
              </CardHeader>
              
              <CardContent className="relative z-10 space-y-3">
                {[
                  { retailer: "AutoZone", price: "$42", status: "In Stock ✅", highlight: false },
                  { retailer: "Amazon", price: "$38", status: "2 days 🚚", highlight: true },
                  { retailer: "O'Reilly", price: "$47", status: "Pickup in 1 hr", highlight: false }
                ].map((option, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.5 + i * 0.08 }}
                    className={`flex items-center justify-between p-4 rounded-xl border ${
                      option.highlight 
                        ? "border-accent/30 bg-accent/10" 
                        : "border-primary/10 bg-primary/5"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-semibold text-foreground">{option.retailer}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className={`text-sm font-semibold ${option.highlight ? "text-accent" : "text-foreground/70"}`}>
                        {option.status}
                      </span>
                      <span className={`text-lg font-bold ${option.highlight ? "text-accent" : "text-foreground"}`}>
                        {option.price}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        </AnimatedSection>
      </div>

      {/* Find Parts Across 9 Marketplaces */}
      <div className="container mx-auto px-6 py-40">
        <AnimatedSection>
          <div className="text-center mb-20 max-w-4xl mx-auto">
            <motion.div
              initial={{ scale: 0.9 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-chart-2/20 bg-chart-2/5 backdrop-blur-md mb-8"
            >
              <Wrench className="h-5 w-5 text-chart-2" />
              <span className="text-sm font-semibold tracking-wide text-chart-2">SMART PARTS FINDER</span>
            </motion.div>
            <h2 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
              Find Parts Across{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-chart-2 to-green-400">
                9 Marketplaces
              </span>
            </h2>
            <p className="text-xl text-foreground/60 leading-relaxed max-w-2xl mx-auto">
              Search AutoZone, O'Reilly, Amazon, NAPA, RockAuto, and more simultaneously. Compare prices, stock status, and delivery ETAs instantly.
            </p>
          </div>

          <div className="grid grid-cols-3 md:grid-cols-5 gap-6 max-w-6xl mx-auto mb-12">
            {[
              { name: "AutoZone", icon: "🏪" },
              { name: "O'Reilly", icon: "🔧" },
              { name: "Amazon", icon: "📦" },
              { name: "NAPA", icon: "⚙️" },
              { name: "RockAuto", icon: "💎" },
              { name: "Advance Auto", icon: "🛞" },
              { name: "OfferUp", icon: "🔄" },
              { name: "Walmart", icon: "🛒" },
              { name: "eBay", icon: "🏷️" },
            ].map((marketplace, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.5, delay: i * 0.05, ease: [0.4, 0, 0.2, 1] }}
                className="flex flex-col items-center gap-3 p-6 rounded-2xl border border-chart-2/10 bg-gradient-to-br from-chart-2/5 to-background hover-elevate"
              >
                <div className="text-4xl">{marketplace.icon}</div>
                <span className="font-semibold text-sm text-center">{marketplace.name}</span>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="max-w-4xl mx-auto p-8 rounded-2xl border border-chart-2/20 bg-gradient-to-br from-chart-2/5 to-background"
          >
            <div className="grid md:grid-cols-3 gap-6">
              {[
                {
                  title: "Real-Time Pricing",
                  desc: "Get instant price updates from all retailers to find the best deal"
                },
                {
                  title: "Stock Status",
                  desc: "See which locations have parts in stock and ready to ship"
                },
                {
                  title: "Smart Recommendations",
                  desc: "EvoSync AI suggests the best value option based on price & reviews"
                },
              ].map((feature, i) => (
                <div key={i} className="text-center">
                  <h3 className="font-bold text-base mb-2">{feature.title}</h3>
                  <p className="text-sm text-foreground/60">{feature.desc}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </AnimatedSection>
      </div>

      {/* Q&A / FAQ Section */}
      <div className="container mx-auto px-6 py-40">
        <AnimatedSection>
          <div className="max-w-4xl mx-auto">
            {/* Header */}
            <div className="text-center mb-16">
              <motion.div
                initial={{ scale: 0.9 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-accent/20 bg-accent/5 backdrop-blur-md mb-8"
              >
                <HelpCircle className="h-5 w-5 text-accent" />
                <span className="text-sm font-semibold tracking-wide text-accent">GOT QUESTIONS?</span>
              </motion.div>
              <h2 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
                Frequently Asked Questions
              </h2>
              <p className="text-xl text-foreground/60 leading-relaxed max-w-2xl mx-auto">
                Find answers to common questions or ask us anything
              </p>
            </div>

            {/* FAQ Cards */}
            <div className="space-y-4 mb-12">
              {[
                {
                  question: "How does EvoSync AI predict maintenance issues?",
                  answer: "EvoSync uses advanced machine learning algorithms trained on millions of vehicle data points. It analyzes your service history, driving patterns, and vehicle specifications to identify patterns and predict potential issues before they become expensive problems.",
                  color: "primary"
                },
                {
                  question: "Can I manage multiple vehicles with one account?",
                  answer: "Absolutely! Free accounts can track up to 2 vehicles, while Premium and Diamond plans offer unlimited vehicle tracking. Each vehicle gets its own detailed dashboard, maintenance schedule, and AI-powered insights.",
                  color: "accent"
                },
                {
                  question: "How accurate is the 3D holographic visualization?",
                  answer: "Our 3D models are built from actual vehicle CAD data and manufacturer specifications. The holographic visualization is accurate enough to help you identify component locations and understand repairs before visiting a mechanic.",
                  color: "purple-500"
                },
                {
                  question: "Is my vehicle data secure and private?",
                  answer: "Yes! We use bank-level encryption (AES-256) for all data storage and transmission. Your information is never shared with third parties without your explicit consent. We're fully GDPR and CCPA compliant.",
                  color: "chart-2"
                },
                {
                  question: "Can I import existing maintenance records?",
                  answer: "Yes! You can import records in three ways: upload receipt photos (our AI extracts the data), paste text descriptions (AI parses it), or manually enter details. You can also use VIN lookup to auto-populate vehicle information.",
                  color: "primary"
                },
              ].map((faq, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-50px" }}
                  transition={{ duration: 0.5, delay: index * 0.08, ease: [0.4, 0, 0.2, 1] }}
                >
                  <details className="group" data-testid={`faq-item-${index}`}>
                    <summary className="flex items-center justify-between p-6 rounded-2xl border cursor-pointer list-none hover-elevate transition-all duration-300" style={{
                      borderColor: `hsl(var(--${faq.color}) / 0.2)`,
                      background: `linear-gradient(to bottom right, hsl(var(--${faq.color}) / 0.05), hsl(var(--background)))`
                    }}>
                      <div className="flex items-center gap-4 flex-1">
                        <div className="p-2.5 rounded-xl" style={{
                          background: `hsl(var(--${faq.color}) / 0.1)`
                        }}>
                          <HelpCircle className="h-5 w-5" style={{
                            color: `hsl(var(--${faq.color}))`
                          }} />
                        </div>
                        <span className="font-semibold text-base">{faq.question}</span>
                      </div>
                      <ChevronDown className="h-5 w-5 text-foreground/60 transition-transform duration-300 group-open:rotate-180 flex-shrink-0 ml-4" />
                    </summary>
                    <div className="px-6 pb-6 pt-4 text-foreground/60 leading-relaxed">
                      {faq.answer}
                    </div>
                  </details>
                </motion.div>
              ))}
            </div>

            {/* Ask a Question CTA */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 }}
              className="relative rounded-2xl overflow-hidden border border-primary/20 bg-gradient-to-r from-primary/5 to-accent/5 p-8"
            >
              <div className="text-center">
                <MessageSquare className="h-10 w-10 text-primary mx-auto mb-4" />
                <h3 className="text-2xl font-bold mb-3">Still have questions?</h3>
                <p className="text-foreground/60 mb-6 max-w-md mx-auto">
                  Can't find what you're looking for? Our support team is ready to help.
                </p>
                <Button
                  size="lg"
                  onClick={handleLogin}
                  className="glow-primary font-semibold rounded-full"
                  data-testid="button-ask-question"
                >
                  <Send className="mr-2 h-4 w-4" />
                  Ask Us Anything
                </Button>
              </div>
            </motion.div>
          </div>
        </AnimatedSection>
      </div>

      {/* Footer */}
      <footer className="border-t border-primary/10 mt-24 bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-16">
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-col md:flex-row justify-between items-center gap-8">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-primary/10">
                  <Car className="h-6 w-6 text-primary" />
                </div>
                <span className="font-bold text-xl">AutoRAY</span>
              </div>
              
              <div className="flex items-center gap-8 text-sm">
                <a 
                  href="/privacy-policy" 
                  className="text-foreground/60 hover:text-primary transition-colors flex items-center gap-2"
                  data-testid="link-footer-privacy"
                >
                  <Shield className="h-4 w-4" />
                  Privacy Policy
                </a>
                <a 
                  href="/terms-of-service" 
                  className="text-foreground/60 hover:text-primary transition-colors flex items-center gap-2"
                  data-testid="link-footer-terms"
                >
                  <FileText className="h-4 w-4" />
                  Terms of Service
                </a>
              </div>

              <p className="text-sm text-foreground/60">
                © 2025 AutoRAY. Powered by AI. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
