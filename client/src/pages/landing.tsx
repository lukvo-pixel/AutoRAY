import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Car, Wrench, History, BarChart3, CheckCircle2, Zap, Sparkles, Brain, Shield, Crown, Gem, TrendingUp, Clock, DollarSign, AlertTriangle, Lightbulb, MessageSquare, Gauge, Calendar, FileText, HelpCircle, Send, ChevronDown } from "lucide-react";
import heroImage from "@assets/generated_images/Futuristic_automotive_AI_hero_22ca773e.png";
import vehicleImage from "@assets/generated_images/Vehicle_holographic_diagnostic_view_9cc3e82b.png";
import carStockImage from "@assets/stock_images/modern_luxury_car_se_a65009cf.jpg";
import carEyesGif from "@assets/9aaf222eb95daf713c85604407af0462_1763260169809.gif";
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
      title: "EvoSync AI Assistant",
      description: "Predicts maintenance failures before they happen. Learns your driving patterns. Conversational diagnostics in natural language. Your personal automotive copilot.",
      bullets: ["Failure prediction", "Pattern learning", "Expert diagnostics"],
      gradientClass: "bg-gradient-to-br from-accent/20 to-accent/5",
    },
    {
      icon: Car,
      title: "Multi-Vehicle Fleet Management",
      description: "Manage gas, electric, and hybrid vehicles seamlessly. Fleet cost reporting and automated scheduling. Perfect for personal collections or small fleets.",
      bullets: ["Any vehicle type", "Cost reporting", "Schedule automation"],
      gradientClass: "bg-gradient-to-br from-primary/20 to-primary/5",
    },
    {
      icon: Wrench,
      title: "Smart Parts Finder",
      description: "Searches AutoZone, O'Reilly, Amazon, NAPA, RockAuto and more. Real-time prices, stock status, and delivery ETAs. AI recommends best value.",
      bullets: ["9 major retailers", "Real-time pricing", "Smart recommendations"],
      gradientClass: "bg-gradient-to-br from-secondary/20 to-secondary/5",
    },
    {
      icon: History,
      title: "Complete Service History",
      description: "Automatically logs services. Upload receipts via photo. VIN lookup support. Every repair tracked with predictive cost analysis.",
      bullets: ["Auto-logging", "Photo import", "VIN support"],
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
              className="text-5xl md:text-7xl font-bold tracking-tight leading-tight"
            >
              The Future of{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-primary">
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
              Meet <span className="text-accent font-bold">EvoSync</span> — your intelligent automotive copilot that learns from your driving patterns, predicts maintenance needs, and saves you thousands in unexpected repairs. Experience the future where AI handles the complexity while you enjoy the drive.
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
                  className="absolute inset-0 bg-gradient-to-r from-cyan-500/30 via-purple-500/20 to-cyan-500/30 blur-3xl rounded-full"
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
                <div className="relative rounded-3xl overflow-hidden p-6 bg-black/60 backdrop-blur-sm">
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
                  
                  {/* GIF Content */}
                  <div className="relative z-5">
                    <img 
                      src={carEyesGif} 
                      alt="EvoSync AI" 
                      className="w-full max-w-sm h-auto"
                    />
                  </div>
                </div>

                {/* Floating Data Overlays */}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.2 }}
                  className="absolute -top-8 -right-8 z-20"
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
                  className="absolute -bottom-8 -right-4 z-20"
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
                  className="absolute -bottom-2 -left-12 z-20"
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
                  className="absolute top-1/2 -right-24 z-20"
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

      {/* Features Grid - Cluely Style */}
      <div id="features-section" className="container mx-auto px-6 py-32">
        <AnimatedSection>
          <div className="text-center mb-20 max-w-4xl mx-auto">
            <motion.div
              initial={{ scale: 0.9 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-primary/20 bg-primary/5 backdrop-blur-md mb-8"
            >
              <Shield className="h-5 w-5 text-primary" />
              <span className="text-sm font-semibold tracking-wide text-primary">NEXT-GEN FEATURES</span>
            </motion.div>
            <h2 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
              Everything You Need,
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Powered by AI</span>
            </h2>
            <p className="text-foreground/60 text-xl max-w-2xl mx-auto leading-relaxed">
              Professional-grade tools with intelligent automation for the modern driver
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ delay: index * 0.08, duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
              >
                <Card className="glass hover-elevate relative overflow-hidden group h-full border border-primary/10">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/0 to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  <CardHeader className="relative z-10 text-center pb-4">
                    <div className="mb-4 mx-auto p-4 rounded-2xl bg-primary/10 w-fit group-hover:bg-primary/20 transition-colors">
                      <feature.icon className="h-8 w-8 text-primary" />
                    </div>
                    <CardTitle className="text-xl font-bold">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="relative z-10">
                    <CardDescription className="text-sm leading-relaxed text-foreground/60 mb-4">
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
              
              <p className="text-xl text-foreground/60 leading-relaxed max-w-3xl mx-auto">
                EvoSync is your intelligent automotive assistant powered by advanced AI. Think of it as having a master mechanic, 
                data analyst, and cost optimizer working 24/7 to keep your vehicles in peak condition.
              </p>
            </div>

            {/* Image with Floating Cards */}
            <div className="relative mb-16">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="relative rounded-3xl overflow-hidden border border-primary/20 shadow-2xl shadow-primary/10"
              >
                <img 
                  src={vehicleImage} 
                  alt="AI-powered vehicle diagnostics" 
                  className="w-full h-auto"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
              </motion.div>
              
              {/* Floating AI Status Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 }}
                className="absolute -top-6 -right-6 p-6 rounded-2xl border border-primary/20 bg-card/95 backdrop-blur-xl shadow-xl shadow-primary/10"
              >
                <div className="text-sm text-muted-foreground mb-2 font-medium">AI Status</div>
                <div className="flex items-center gap-3 mb-2">
                  <div className="h-3 w-3 rounded-full bg-green-500 animate-pulse shadow-lg shadow-green-500/50" />
                  <span className="text-base font-bold">Online & Learning</span>
                </div>
                <div className="text-xs text-muted-foreground">Processing 1,247 data points</div>
              </motion.div>

              {/* Floating Prediction Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.5 }}
                className="absolute -bottom-6 -left-6 p-6 rounded-2xl border border-accent/20 bg-card/95 backdrop-blur-xl shadow-xl shadow-accent/10"
              >
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="h-4 w-4 text-accent" />
                  <span className="text-sm font-bold">Next Service</span>
                </div>
                <div className="text-2xl font-bold text-accent mb-1">2,400 miles</div>
                <div className="text-xs text-muted-foreground">Oil change recommended</div>
              </motion.div>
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

      {/* Advanced Features Showcase - Cluely Style */}
      <div className="container mx-auto px-6 py-32">
        <AnimatedSection>
          <div className="text-center mb-20 max-w-4xl mx-auto">
            <motion.div
              initial={{ scale: 0.9 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-primary/20 bg-primary/5 backdrop-blur-md mb-8"
            >
              <TrendingUp className="h-5 w-5 text-primary" />
              <span className="text-sm font-semibold tracking-wide text-primary">ADVANCED CAPABILITIES</span>
            </motion.div>
            <h2 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
              Tools That Work
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Smarter Than Ever</span>
            </h2>
            <p className="text-foreground/60 text-xl max-w-2xl mx-auto leading-relaxed">
              Every feature designed to save you time, money, and stress
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 max-w-6xl mx-auto">
            {/* 3D Hologram Feature */}
            <AnimatedSection delay={0.1}>
              <Card className="hover-elevate border border-primary/10 bg-gradient-to-br from-primary/5 to-background relative overflow-hidden group h-full">
                <div className="absolute inset-0 bg-gradient-to-br from-primary/0 to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <CardHeader className="relative z-10 text-center pb-4">
                  <div className="mb-4 mx-auto p-4 rounded-2xl bg-primary/10 w-fit group-hover:bg-primary/20 transition-colors">
                    <Gauge className="h-8 w-8 text-primary" />
                  </div>
                  <CardTitle className="text-xl font-bold mb-3">3D Holographic Visualization</CardTitle>
                  <CardDescription className="text-sm leading-relaxed text-foreground/60">
                    Experience your vehicles like never before with interactive 3D holographic displays. Rotate, zoom, and inspect every detail in stunning cyberpunk-styled graphics that make diagnostics feel futuristic.
                  </CardDescription>
                </CardHeader>
                <CardContent className="relative z-10">
                  <ul className="space-y-2 text-sm text-foreground/60">
                    <li className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                      Real-time 360° vehicle rotation
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                      Interactive component highlighting
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-primary" />
                      Holographic effects and animations
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </AnimatedSection>

            {/* Car Finder Feature */}
            <AnimatedSection delay={0.2}>
              <Card className="hover-elevate border border-accent/10 bg-gradient-to-br from-accent/5 to-background relative overflow-hidden group h-full">
                <div className="absolute inset-0 bg-gradient-to-br from-accent/0 to-accent/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <CardHeader className="relative z-10 text-center pb-4">
                  <div className="mb-4 mx-auto p-4 rounded-2xl bg-accent/10 w-fit group-hover:bg-accent/20 transition-colors">
                    <Car className="h-8 w-8 text-accent" />
                  </div>
                  <CardTitle className="text-xl font-bold mb-3">Multi-Marketplace Car Finder</CardTitle>
                  <CardDescription className="text-sm leading-relaxed text-foreground/60">
                    Search across 6 major car marketplaces instantly. Our intelligent system understands complex queries, handles multi-word makes, and automatically resolves branded variants like Mercedes-AMG to Mercedes-Benz.
                  </CardDescription>
                </CardHeader>
                <CardContent className="relative z-10">
                  <ul className="space-y-2 text-sm text-foreground/60">
                    <li className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-accent" />
                      Searches Autotrader, Cars.com, CarGurus, Edmunds, CarMax, TrueCar
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-accent" />
                      Advanced filters: year range, price, location
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-accent" />
                      EvoSync AI shopping recommendations
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </AnimatedSection>

            {/* Parts Finder Feature */}
            <AnimatedSection delay={0.3}>
              <Card className="hover-elevate border border-chart-2/10 bg-gradient-to-br from-chart-2/5 to-background relative overflow-hidden group h-full">
                <div className="absolute inset-0 bg-gradient-to-br from-chart-2/0 to-chart-2/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <CardHeader className="relative z-10 text-center pb-4">
                  <div className="mb-4 mx-auto p-4 rounded-2xl bg-chart-2/10 w-fit group-hover:bg-chart-2/20 transition-colors">
                    <Wrench className="h-8 w-8 text-chart-2" />
                  </div>
                  <CardTitle className="text-xl font-bold mb-3">Smart Parts Finder</CardTitle>
                  <CardDescription className="text-sm leading-relaxed text-foreground/60">
                    Find the right parts at the best prices across 9 major retailers including AutoZone, Advance Auto Parts, O'Reilly, NAPA, RockAuto, and Amazon. Compare prices instantly and get EvoSync's smart recommendations.
                  </CardDescription>
                </CardHeader>
                <CardContent className="relative z-10">
                  <ul className="space-y-2 text-sm text-foreground/60">
                    <li className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-chart-2" />
                      Real-time price comparison
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-chart-2" />
                      AI-powered part recommendations
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-chart-2" />
                      Direct links to retailer websites
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </AnimatedSection>

            {/* Analytics & Insights */}
            <AnimatedSection delay={0.4}>
              <Card className="hover-elevate border border-purple-500/10 bg-gradient-to-br from-purple-500/5 to-background relative overflow-hidden group h-full">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/0 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <CardHeader className="relative z-10 text-center pb-4">
                  <div className="mb-4 mx-auto p-4 rounded-2xl bg-purple-500/10 w-fit group-hover:bg-purple-500/20 transition-colors">
                    <BarChart3 className="h-8 w-8 text-purple-500" />
                  </div>
                  <CardTitle className="text-xl font-bold mb-3">Analytics & Insights</CardTitle>
                  <CardDescription className="text-sm leading-relaxed text-foreground/60">
                    Beautiful, interactive charts track your maintenance costs and service frequency over time. Spot trends, predict future expenses, and make data-driven decisions about your fleet.
                  </CardDescription>
                </CardHeader>
                <CardContent className="relative z-10">
                  <ul className="space-y-2 text-sm text-foreground/60">
                    <li className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-purple-500" />
                      Cost trends over time
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-purple-500" />
                      Service frequency tracking
                    </li>
                    <li className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-purple-500" />
                      Predictive budget planning
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </AnimatedSection>
          </div>
        </AnimatedSection>
      </div>

      {/* Benefits Section */}
      <div className="container mx-auto px-6 py-32">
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

      {/* Testimonials / Social Proof Section */}
      <div className="container mx-auto px-6 py-32">
        <AnimatedSection>
          <div className="text-center mb-20 max-w-4xl mx-auto">
            <motion.div
              initial={{ scale: 0.9 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-accent/20 bg-accent/5 backdrop-blur-md mb-8"
            >
              <Sparkles className="h-5 w-5 text-accent" />
              <span className="text-sm font-semibold tracking-wide text-accent">TRUSTED BY THOUSANDS</span>
            </motion.div>
            <h2 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
              Drivers Love AutoRAY
            </h2>
            <p className="text-xl text-foreground/60 leading-relaxed max-w-2xl mx-auto">
              Join thousands of smart drivers who've transformed their vehicle maintenance experience
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {[
              {
                quote: "EvoSync predicted my transmission issue 2 weeks before it would've left me stranded. Saved me $3,000 in towing and emergency repairs!",
                author: "Michael Chen",
                role: "Tesla Model 3 Owner",
                stat: "Saved $3,000",
                color: "primary"
              },
              {
                quote: "Managing my fleet of 12 vehicles used to be a nightmare. AutoRAY's AI organizes everything and even negotiates with mechanics for better rates.",
                author: "Sarah Martinez",
                role: "Fleet Manager",
                stat: "12 Vehicles",
                color: "accent"
              },
              {
                quote: "The 3D hologram feature is mind-blowing! I can actually see what needs fixing before taking it to the shop. No more getting scammed by mechanics.",
                author: "David Thompson",
                role: "BMW M5 Enthusiast",
                stat: "100% Transparency",
                color: "purple-500"
              }
            ].map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.6, delay: index * 0.1, ease: [0.4, 0, 0.2, 1] }}
              >
                <Card className="hover-elevate h-full border relative overflow-hidden group" style={{
                  borderColor: `hsl(var(--${testimonial.color}) / 0.2)`
                }}>
                  <div className="absolute top-0 right-0 w-32 h-32 opacity-5" style={{
                    background: `radial-gradient(circle, hsl(var(--${testimonial.color})) 0%, transparent 70%)`
                  }} />
                  
                  <CardHeader>
                    <div className="flex items-center gap-1 mb-4">
                      {[...Array(5)].map((_, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, scale: 0 }}
                          whileInView={{ opacity: 1, scale: 1 }}
                          viewport={{ once: true }}
                          transition={{ delay: index * 0.1 + i * 0.05 }}
                        >
                          <Sparkles className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                        </motion.div>
                      ))}
                    </div>
                    <CardDescription className="text-base leading-relaxed text-foreground/60 italic">
                      "{testimonial.quote}"
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-bold">{testimonial.author}</p>
                        <p className="text-sm text-foreground/60">{testimonial.role}</p>
                      </div>
                      <Badge variant="outline" className="font-semibold" style={{
                        borderColor: `hsl(var(--${testimonial.color}) / 0.3)`,
                        color: `hsl(var(--${testimonial.color}))`
                      }}>
                        {testimonial.stat}
                      </Badge>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Stats Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
            className="mt-20 p-12 rounded-2xl border border-primary/20 bg-gradient-to-r from-primary/5 via-accent/5 to-purple-500/5 backdrop-blur-sm"
          >
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {[
                { value: "50K+", label: "Active Users", icon: Car },
                { value: "2M+", label: "Vehicles Tracked", icon: Gauge },
                { value: "$15M+", label: "Saved in Repairs", icon: DollarSign },
                { value: "98%", label: "Satisfaction Rate", icon: Sparkles }
              ].map((stat, i) => (
                <motion.div
                  key={i}
                  initial={{ scale: 0.9, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.4 + i * 0.08 }}
                  className="text-center"
                >
                  <div className="mb-3 flex justify-center">
                    <div className="p-3 rounded-xl bg-primary/10">
                      <stat.icon className="h-6 w-6 text-primary" />
                    </div>
                  </div>
                  <div className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary via-accent to-purple-500 bg-clip-text text-transparent mb-2">
                    {stat.value}
                  </div>
                  <div className="text-sm text-foreground/60 uppercase tracking-wide">
                    {stat.label}
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </AnimatedSection>
      </div>

      {/* Ready for the Future CTA - Before Pricing */}
      <div className="container mx-auto px-6 py-32">
        <AnimatedSection>
          <div className="max-w-4xl mx-auto">
            <div className="relative rounded-3xl overflow-hidden border border-primary/20 bg-gradient-to-r from-primary/5 via-accent/5 to-primary/5 backdrop-blur-sm">
              <div className="absolute inset-0 opacity-50" style={{
                backgroundImage: `radial-gradient(circle at 50% 50%, rgba(0, 212, 255, 0.05) 0%, transparent 50%)`,
              }} />
              
              <div className="relative z-10 p-16 text-center">
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                  className="inline-flex p-4 rounded-2xl bg-primary/10 mb-8"
                >
                  <Zap className="h-10 w-10 text-primary" />
                </motion.div>
                <h2 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">Ready for the Future?</h2>
                <p className="text-xl text-foreground/60 mb-10 max-w-2xl mx-auto leading-relaxed">
                  Join thousands of drivers using AI-powered intelligence for smarter vehicle maintenance.
                </p>
                <Button
                  size="lg"
                  onClick={handleLogin}
                  className="text-lg px-12 h-16 glow-primary font-semibold rounded-full"
                  data-testid="button-cta-ready-future"
                >
                  <Sparkles className="mr-2 h-5 w-5" />
                  Start Free Today
                </Button>
              </div>
            </div>
          </div>
        </AnimatedSection>
      </div>

      {/* Pricing Section */}
      <div className="container mx-auto px-6 py-32">
        <AnimatedSection>
          <div className="text-center mb-20 max-w-4xl mx-auto">
            <motion.div
              initial={{ scale: 0.9 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-primary/20 bg-primary/5 backdrop-blur-md mb-8"
            >
              <Crown className="h-5 w-5 text-primary" />
              <span className="text-sm font-semibold tracking-wide text-primary">SUBSCRIPTION PLANS</span>
            </motion.div>
            <h2 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
              Choose Your Plan
            </h2>
            <p className="text-xl text-foreground/60 leading-relaxed max-w-2xl mx-auto">
              From hobbyists to professionals, we have a plan that fits your needs
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
            {/* Free Plan */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.4, 0, 0.2, 1] }}
            >
              <Card className="relative border border-primary/10 bg-gradient-to-b from-card/50 to-background hover-elevate h-full" data-testid="card-plan-free">
                <CardHeader className="text-center pb-6">
                  <div className="mx-auto mb-4 p-4 rounded-2xl bg-primary/5 w-fit">
                    <Zap className="h-8 w-8 text-foreground/60" />
                  </div>
                  <CardTitle className="text-2xl mb-3">Free</CardTitle>
                  <div className="mb-4">
                    <span className="text-5xl font-bold">$0</span>
                    <span className="text-foreground/60">/month</span>
                  </div>
                  <CardDescription className="text-base text-foreground/60">Perfect for getting started</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <ul className="space-y-3">
                    {[
                      "Up to 2 vehicles",
                      "Basic maintenance tracking",
                      "Service history",
                      "Parts search",
                      "Mobile access",
                    ].map((feature, i) => (
                      <li key={i} className="flex items-center gap-3">
                        <CheckCircle2 className="h-5 w-5 text-foreground/60 flex-shrink-0" />
                        <span className="text-sm text-foreground/60">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button 
                    className="w-full" 
                    variant="outline"
                    onClick={handleLogin}
                    data-testid="button-plan-free"
                  >
                    Start Free
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            {/* Premium Plan */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, delay: 0.2, ease: [0.4, 0, 0.2, 1] }}
            >
              <Card className="relative border border-primary/20 bg-gradient-to-b from-primary/5 to-background hover-elevate scale-105 shadow-xl shadow-primary/10 h-full" data-testid="card-plan-premium">
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                  <Badge className="bg-primary text-primary-foreground px-4 py-1.5 font-semibold tracking-wide">
                    Most Popular
                  </Badge>
                </div>
                <CardHeader className="text-center pb-6 pt-8">
                  <div className="mx-auto mb-4 p-4 rounded-2xl bg-primary/10 w-fit">
                    <Crown className="h-8 w-8 text-primary" />
                  </div>
                  <CardTitle className="text-2xl mb-3">Premium</CardTitle>
                  <div className="mb-4">
                    <span className="text-5xl font-bold text-primary">$10</span>
                    <span className="text-foreground/60">/month</span>
                  </div>
                  <CardDescription className="text-base text-foreground/60">For serious enthusiasts</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <ul className="space-y-3">
                    {[
                      "Unlimited vehicles",
                      "EvoSync Assistant access",
                      "Predictive maintenance",
                      "Advanced analytics",
                      "Cost tracking & trends",
                      "Priority support",
                      "Export reports",
                    ].map((feature, i) => (
                      <li key={i} className="flex items-center gap-3">
                        <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0" />
                        <span className="text-sm font-medium">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button 
                    className="w-full glow-primary" 
                    onClick={handleLogin}
                    data-testid="button-plan-premium"
                  >
                    <Crown className="mr-2 h-4 w-4" />
                    Upgrade to Premium
                  </Button>
                </CardContent>
              </Card>
            </motion.div>

            {/* Diamond Plan */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.6, delay: 0.3, ease: [0.4, 0, 0.2, 1] }}
            >
              <Card className="relative border border-accent/20 bg-gradient-to-b from-accent/5 to-background hover-elevate h-full" data-testid="card-plan-diamond">
                <CardHeader className="text-center pb-6">
                  <div className="mx-auto mb-4 p-4 rounded-2xl bg-accent/10 w-fit">
                    <Gem className="h-8 w-8 text-accent" />
                  </div>
                  <CardTitle className="text-2xl mb-3">Diamond</CardTitle>
                  <div className="mb-4">
                    <span className="text-5xl font-bold text-accent">$15</span>
                    <span className="text-foreground/60">/month</span>
                  </div>
                  <CardDescription className="text-base text-foreground/60">For professionals & fleets</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <ul className="space-y-3">
                    {[
                      "Everything in Premium",
                      "Fleet management tools",
                      "Multi-user collaboration",
                      "Custom maintenance schedules",
                      "API access",
                      "White-label reports",
                      "Dedicated account manager",
                      "24/7 priority support",
                    ].map((feature, i) => (
                      <li key={i} className="flex items-center gap-3">
                        <CheckCircle2 className="h-5 w-5 text-accent flex-shrink-0" />
                        <span className="text-sm font-medium">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <Button 
                    className="w-full glow-accent bg-accent hover:bg-accent/90" 
                    onClick={handleLogin}
                    data-testid="button-plan-diamond"
                  >
                    <Gem className="mr-2 h-4 w-4" />
                    Go Diamond
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Pricing Note */}
          <div className="text-center mt-12">
            <p className="text-sm text-foreground/60">
              All plans include secure data storage and regular updates. Cancel anytime.
            </p>
          </div>
        </AnimatedSection>
      </div>

      {/* Q&A / FAQ Section */}
      <div className="container mx-auto px-6 py-32">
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
