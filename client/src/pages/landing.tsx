import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Brain, Wrench, History, BarChart3, CheckCircle2, Zap, Sparkles, Shield, TrendingUp, Clock, DollarSign, AlertTriangle, Lightbulb, MessageSquare, Gauge, Search, Cube, Users } from "lucide-react";
import { motion, useScroll, useTransform, useInView } from "framer-motion";
import { useRef, useEffect, useState } from "react";

// Animated counter component
function Counter({ end, duration = 2 }: { end: number; duration?: number }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;
    let startTime: number;
    const animate = (currentTime: number) => {
      if (!startTime) startTime = currentTime;
      const progress = (currentTime - startTime) / (duration * 1000);
      if (progress < 1) {
        setCount(Math.floor(end * progress));
        requestAnimationFrame(animate);
      } else {
        setCount(end);
      }
    };
    requestAnimationFrame(animate);
  }, [isInView, end, duration]);

  return <span ref={ref}>{count.toLocaleString()}</span>;
}

// Particle background component
function ParticleBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {[...Array(20)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 bg-accent/30 rounded-full"
          initial={{
            x: Math.random() * 100 + '%',
            y: Math.random() * 100 + '%',
            opacity: Math.random() * 0.5 + 0.25,
          }}
          animate={{
            y: [null, Math.random() * -100 - 50 + 'px'],
            opacity: [null, 0],
          }}
          transition={{
            duration: Math.random() * 3 + 4,
            repeat: Infinity,
            ease: 'easeOut',
            delay: Math.random() * 2,
          }}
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

  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"]
  });

  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5], [1, 0.8]);
  const y = useTransform(scrollYProgress, [0, 0.5], [0, 100]);

  const features = [
    {
      icon: Brain,
      title: "EvoSync AI Assistant",
      description: "24/7 automotive AI mechanic that predicts issues and answers questions",
      color: "from-cyan-500/20 to-blue-500/10",
      borderColor: "border-cyan-500/30",
    },
    {
      icon: TrendingUp,
      title: "Predictive Maintenance",
      description: "AI analyzes driving patterns and service history to forecast failures early",
      color: "from-purple-500/20 to-pink-500/10",
      borderColor: "border-purple-500/30",
    },
    {
      icon: Search,
      title: "Smart Parts Finder",
      description: "Search AutoZone, O'Reilly, NAPA, Amazon, and more with AI price comparison",
      color: "from-green-500/20 to-teal-500/10",
      borderColor: "border-green-500/30",
    },
    {
      icon: Gauge,
      title: "Marketplace Search",
      description: "Find cars across Autotrader, CarMax, Cars.com, and CarGurus",
      color: "from-orange-500/20 to-red-500/10",
      borderColor: "border-orange-500/30",
    },
    {
      icon: Cube,
      title: "3D Hologram Visualization",
      description: "Real-time 360º vehicle hologram with component highlighting",
      color: "from-indigo-500/20 to-cyan-500/10",
      borderColor: "border-indigo-500/30",
    },
    {
      icon: History,
      title: "Service History",
      description: "Track every oil change, repair, and cost with trend analytics",
      color: "from-violet-500/20 to-purple-500/10",
      borderColor: "border-violet-500/30",
    },
  ];

  const stats = [
    { label: "50,000+", value: 50000, suffix: " Users", icon: Users },
    { label: "2M", value: 2000000, suffix: " Vehicles Tracked", icon: BarChart3 },
    { label: "$15M", value: 15000000, suffix: " Saved", icon: DollarSign },
    { label: "98%", value: 98, suffix: "% Satisfaction", icon: CheckCircle2 },
  ];

  return (
    <div className="min-h-screen bg-black text-white overflow-hidden">
      {/* Navigation */}
      <nav className="sticky top-0 z-40 border-b border-cyan-500/20 bg-black/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
            AutoRAY
          </motion.div>
          <motion.button
            onClick={handleLogin}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-6 py-2 rounded-lg bg-gradient-to-r from-cyan-500 to-purple-600 hover:shadow-lg hover:shadow-cyan-500/50 transition-all font-semibold"
          >
            Sign In
          </motion.button>
        </div>
      </nav>

      {/* Hero Section */}
      <div ref={heroRef} className="relative min-h-screen flex items-center justify-center overflow-hidden px-6 py-24">
        {/* Background Effects */}
        <div className="absolute inset-0 bg-gradient-to-b from-black via-purple-950/20 to-black" />
        
        {/* Animated grid */}
        <motion.div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: `linear-gradient(rgba(0, 212, 255, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 212, 255, 0.1) 1px, transparent 1px)`,
            backgroundSize: '50px 50px',
          }}
          animate={{ y: [0, 50] }}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
        />

        {/* Gradient orbs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div
            className="absolute top-20 -left-32 w-96 h-96 bg-cyan-500/20 rounded-full blur-3xl"
            animate={{ x: [0, 50, 0], y: [0, 30, 0] }}
            transition={{ duration: 8, repeat: Infinity }}
          />
          <motion.div
            className="absolute -bottom-32 right-0 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl"
            animate={{ x: [0, -50, 0], y: [0, -30, 0] }}
            transition={{ duration: 8, repeat: Infinity, delay: 1 }}
          />
        </div>

        {/* Particles */}
        <ParticleBackground />

        {/* Hero Content */}
        <motion.div
          style={{ opacity, scale, y }}
          className="relative z-10 max-w-4xl mx-auto text-center space-y-8"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <Badge variant="outline" className="border-cyan-500/50 bg-cyan-500/10 text-cyan-300 px-4 py-1.5">
              <Sparkles className="h-4 w-4 mr-2" />
              POWERED BY AI
            </Badge>
          </motion.div>

          {/* Main Title with Letter Spacing Animation */}
          <motion.h1
            className="text-5xl md:text-7xl font-black leading-tight"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.3 }}
          >
            <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-500 bg-clip-text text-transparent">
              Your Vehicle's AI Brain
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            className="text-lg md:text-xl text-gray-300 max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5 }}
          >
            Predictive maintenance, AI insights, and intelligent vehicle management—all in one platform
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            className="flex flex-col sm:flex-row gap-4 justify-center pt-8"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.7 }}
          >
            <motion.button
              onClick={handleLogin}
              whileHover={{
                scale: 1.05,
                boxShadow: '0 0 30px rgba(0, 212, 255, 0.6)',
              }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-3 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 font-semibold transition-all"
            >
              Start Free Trial
            </motion.button>
            <motion.button
              onClick={handleExploreFeatures}
              whileHover={{
                scale: 1.05,
                borderColor: 'rgba(168, 85, 247, 0.8)',
                boxShadow: '0 0 20px rgba(168, 85, 247, 0.3)',
              }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-3 rounded-lg border border-purple-500/30 font-semibold hover:bg-purple-500/10 transition-all"
            >
              Explore Features
            </motion.button>
          </motion.div>

          {/* Hologram Car Visualization */}
          <motion.div
            className="mt-20 relative h-64 md:h-96 flex items-center justify-center"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.9, type: 'spring' }}
          >
            <motion.div
              className="absolute w-40 h-40 md:w-64 md:h-64 rounded-full border-2 border-cyan-500/30 bg-gradient-to-br from-cyan-500/10 to-purple-500/10 backdrop-blur-md"
              animate={{
                boxShadow: [
                  '0 0 20px rgba(0, 212, 255, 0.3)',
                  '0 0 40px rgba(0, 212, 255, 0.6)',
                  '0 0 20px rgba(0, 212, 255, 0.3)',
                ],
              }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              <motion.div
                className="absolute inset-0 rounded-full border border-purple-500/20"
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
              />
            </motion.div>
            <motion.div
              className="absolute w-32 h-32 md:w-48 md:h-48 rounded-full bg-gradient-to-r from-cyan-400/20 to-purple-600/20 blur-2xl"
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 4, repeat: Infinity }}
            />
            <Cube className="w-20 h-20 md:w-32 md:h-32 text-cyan-400 relative z-10" />
          </motion.div>
        </motion.div>
      </div>

      {/* Features Section */}
      <section id="features-section" className="relative py-24 px-6 border-t border-cyan-500/20">
        <div className="max-w-7xl mx-auto">
          {/* Section Title */}
          <motion.div
            className="text-center mb-16"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              <span className="bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
                Intelligent Vehicle Management
              </span>
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Industry-leading AI-powered features that keep your vehicles running at peak performance
            </p>
          </motion.div>

          {/* Features Grid - 3x2 */}
          <div className="grid md:grid-cols-3 gap-6 mb-8">
            {features.map((feature, i) => {
              const Icon = feature.icon;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: i * 0.1 }}
                  viewport={{ once: true }}
                  whileHover={{ y: -5 }}
                  className={`group p-6 rounded-xl border ${feature.borderColor} bg-gradient-to-br ${feature.color} backdrop-blur-md hover:shadow-lg hover:shadow-cyan-500/20 transition-all`}
                >
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 10 }}
                    transition={{ type: 'spring', stiffness: 400 }}
                    className="mb-4 p-3 w-fit bg-gradient-to-br from-cyan-500/20 to-purple-500/20 rounded-lg"
                  >
                    <Icon className="w-6 h-6 text-cyan-400 group-hover:text-purple-400 transition-colors" />
                  </motion.div>
                  <h3 className="font-bold text-lg mb-2 text-white group-hover:text-cyan-400 transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-gray-400 group-hover:text-gray-300 transition-colors">
                    {feature.description}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stats Section with Counter Animation */}
      <section className="relative py-24 px-6 border-t border-cyan-500/20 bg-gradient-to-b from-purple-950/20 to-black">
        <div className="max-w-7xl mx-auto">
          <motion.div
            className="grid grid-cols-2 md:grid-cols-4 gap-8"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            {stats.map((stat, i) => {
              const StatIcon = stat.icon;
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.6, delay: i * 0.1 }}
                  viewport={{ once: true }}
                  className="text-center"
                >
                  <motion.div
                    className="w-12 h-12 mx-auto mb-4 p-3 bg-gradient-to-br from-cyan-500/20 to-purple-500/20 rounded-lg flex items-center justify-center"
                    whileHover={{ scale: 1.1 }}
                  >
                    <StatIcon className="w-6 h-6 text-cyan-400" />
                  </motion.div>
                  <div className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
                    <Counter end={stat.value} />
                    {stat.value >= 1000000 && 'M+'}
                    {stat.value < 1000000 && stat.value >= 1000 && 'K+'}
                    {stat.value === 98 && '%'}
                  </div>
                  <p className="text-gray-400 text-sm mt-2">{stat.label}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-24 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.h2
            className="text-4xl md:text-5xl font-bold mb-6"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <span className="bg-gradient-to-r from-cyan-400 to-purple-500 bg-clip-text text-transparent">
              Ready to Transform Your Fleet?
            </span>
          </motion.h2>
          <motion.p
            className="text-gray-400 text-lg mb-8 max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            viewport={{ once: true }}
          >
            Join thousands of vehicle owners who trust AutoRAY for predictive maintenance and AI-powered insights
          </motion.p>
          <motion.button
            onClick={handleLogin}
            whileHover={{
              scale: 1.05,
              boxShadow: '0 0 40px rgba(0, 212, 255, 0.8)',
            }}
            whileTap={{ scale: 0.95 }}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            viewport={{ once: true }}
            className="px-10 py-4 rounded-lg bg-gradient-to-r from-cyan-500 to-purple-600 font-bold text-lg transition-all"
          >
            Get Started Free
          </motion.button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-cyan-500/20 py-12 px-6 text-gray-500 text-sm">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <p>&copy; 2025 AutoRAY. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="/privacy-policy" className="hover:text-cyan-400 transition-colors">Privacy Policy</a>
            <a href="/terms-of-service" className="hover:text-cyan-400 transition-colors">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
