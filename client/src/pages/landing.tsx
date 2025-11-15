import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Car, Wrench, History, BarChart3, CheckCircle2, Zap, Sparkles, Brain, Shield, Crown, Gem } from "lucide-react";
import heroImage from "@assets/generated_images/Futuristic_automotive_AI_hero_22ca773e.png";
import vehicleImage from "@assets/generated_images/Vehicle_holographic_diagnostic_view_9cc3e82b.png";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  const features = [
    {
      icon: Brain,
      title: "EVO AI Assistant",
      description: "Your intelligent copilot for predictive maintenance and vehicle insights.",
      gradientClass: "bg-gradient-to-br from-accent/20 to-accent/5",
    },
    {
      icon: Car,
      title: "Multi-Vehicle Fleet",
      description: "Manage unlimited gas and electric vehicles with advanced tracking.",
      gradientClass: "bg-gradient-to-br from-primary/20 to-primary/5",
    },
    {
      icon: Wrench,
      title: "Smart Parts Finder",
      description: "AI-powered part recommendations with real-time pricing from top retailers.",
      gradientClass: "bg-gradient-to-br from-secondary/20 to-secondary/5",
    },
    {
      icon: History,
      title: "Complete History",
      description: "Detailed service records with intelligent cost analysis and trends.",
      gradientClass: "bg-gradient-to-br from-chart-2/20 to-chart-2/5",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section with Background Image */}
      <div className="relative overflow-hidden">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/80 to-background z-10" />
          <img 
            src={heroImage} 
            alt="Futuristic automotive AI" 
            className="w-full h-full object-cover opacity-40"
          />
        </div>

        {/* Animated Grid Overlay */}
        <div className="absolute inset-0 z-0" style={{
          backgroundImage: `linear-gradient(rgba(0, 212, 255, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 212, 255, 0.03) 1px, transparent 1px)`,
          backgroundSize: '50px 50px',
        }} />

        {/* Hero Content */}
        <div className="relative z-20 container mx-auto px-6 py-24 md:py-32">
          <div className="text-center max-w-4xl mx-auto space-y-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/20 bg-primary/5 backdrop-blur-sm mb-4">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-primary">AI-Powered Intelligence</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight">
              The Future of{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-accent to-primary animate-gradient-x">
                Vehicle Maintenance
              </span>
            </h1>
            
            <p className="text-xl md:text-2xl text-foreground/80 max-w-3xl mx-auto leading-relaxed">
              AutoRAI combines cutting-edge AI technology with comprehensive vehicle tracking. 
              Meet <span className="text-accent font-semibold">EVO</span>, your intelligent automotive assistant.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Button
                size="lg"
                onClick={handleLogin}
                className="text-lg px-10 h-14 glow-primary"
                data-testid="button-login"
              >
                <Zap className="mr-2 h-5 w-5" />
                Start Free
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="text-lg px-10 h-14 backdrop-blur-sm"
                data-testid="button-learn-more"
              >
                Explore Features
              </Button>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-3 gap-8 pt-12 max-w-2xl mx-auto">
              {[
                { value: "AI", label: "Powered" },
                { value: "300+", label: "Parts" },
                { value: "∞", label: "Vehicles" },
              ].map((stat, i) => (
                <div key={i} className="text-center">
                  <div className="text-3xl md:text-4xl font-bold text-primary mb-1">{stat.value}</div>
                  <div className="text-sm text-muted-foreground">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="container mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/20 bg-primary/5 mb-4">
            <Shield className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">Next-Gen Features</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Everything You Need, Powered by AI
          </h2>
          <p className="text-muted-foreground text-xl max-w-2xl mx-auto">
            Professional-grade tools with intelligent automation for the modern driver
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <Card key={index} className={`hover-elevate border-primary/10 ${feature.gradientClass} backdrop-blur-sm relative overflow-hidden group`}>
              <div className="absolute inset-0 bg-gradient-to-br from-primary/0 via-primary/0 to-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <CardHeader className="relative z-10">
                <div className="mb-4 p-3 rounded-lg bg-background/50 backdrop-blur-sm w-fit">
                  <feature.icon className="h-8 w-8 text-primary" />
                </div>
                <CardTitle className="text-xl">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent className="relative z-10">
                <CardDescription className="text-base">
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* EVO AI Section */}
      <div className="container mx-auto px-6 py-24">
        <div className="relative rounded-2xl overflow-hidden border border-accent/20 bg-gradient-to-br from-accent/10 via-background to-background">
          <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent" />
          
          <div className="relative z-10 grid md:grid-cols-2 gap-12 p-12 md:p-16 items-center">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-accent/30 bg-accent/10 backdrop-blur-sm">
                <Brain className="h-4 w-4 text-accent" />
                <span className="text-sm font-medium text-accent">AI Assistant</span>
              </div>
              
              <h2 className="text-4xl md:text-5xl font-bold">
                Meet <span className="text-accent">EVO</span>
              </h2>
              
              <p className="text-lg text-muted-foreground leading-relaxed">
                Your intelligent automotive copilot. EVO analyzes your vehicle data, predicts maintenance needs, 
                and provides expert recommendations in natural language. It's like having a master mechanic in your pocket.
              </p>

              <div className="space-y-3">
                {[
                  "Predictive maintenance alerts",
                  "Natural language interactions",
                  "Intelligent cost analysis",
                  "Part recommendations",
                ].map((feature, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <div className="h-6 w-6 rounded-full bg-accent/20 flex items-center justify-center">
                      <CheckCircle2 className="h-4 w-4 text-accent" />
                    </div>
                    <span className="text-base">{feature}</span>
                  </div>
                ))}
              </div>

              <Button
                size="lg"
                className="glow-accent mt-4"
                onClick={handleLogin}
              >
                <Brain className="mr-2 h-5 w-5" />
                Talk to EVO
              </Button>
            </div>

            <div className="relative">
              <div className="relative rounded-xl overflow-hidden border border-primary/20 shadow-2xl">
                <img 
                  src={vehicleImage} 
                  alt="AI-powered vehicle diagnostics" 
                  className="w-full h-auto"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
              </div>
              
              {/* Floating Elements */}
              <div className="absolute -top-4 -right-4 p-4 rounded-lg border border-primary/20 bg-background/90 backdrop-blur-sm shadow-lg">
                <div className="text-sm text-muted-foreground mb-1">AI Status</div>
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-chart-2 animate-pulse" />
                  <span className="text-sm font-medium">Online</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Benefits Section */}
      <div className="container mx-auto px-6 py-24">
        <Card className="border-primary/10 bg-gradient-to-br from-primary/5 to-background backdrop-blur-sm">
          <CardHeader className="text-center pb-12">
            <CardTitle className="text-4xl mb-4">Why Choose AutoRAI?</CardTitle>
            <CardDescription className="text-xl">
              The most advanced vehicle maintenance platform ever built
            </CardDescription>
          </CardHeader>
          <CardContent className="pb-12">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-5xl mx-auto">
              {[
                "Unlimited vehicle tracking",
                "AI-powered predictions",
                "Never miss maintenance",
                "Real-time cost tracking",
                "300+ parts database",
                "Complete service history",
                "Intelligent reminders",
                "Multi-platform access",
                "Secure data storage",
              ].map((benefit, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="mt-1">
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                  </div>
                  <span className="text-base">{benefit}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pricing Section */}
      <div className="container mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-primary/20 bg-primary/5 mb-4">
            <Crown className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium">Subscription Plans</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            Choose Your Plan
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            From hobbyists to professionals, we have a plan that fits your needs
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {/* Free Plan */}
          <Card className="relative border-primary/20 bg-gradient-to-b from-card/50 to-background hover-elevate" data-testid="card-plan-free">
            <CardHeader className="text-center pb-8">
              <div className="mx-auto mb-4 p-3 rounded-full bg-muted/50 w-fit">
                <Zap className="h-8 w-8 text-muted-foreground" />
              </div>
              <CardTitle className="text-2xl mb-2">Free</CardTitle>
              <div className="mb-4">
                <span className="text-5xl font-bold">$0</span>
                <span className="text-muted-foreground">/month</span>
              </div>
              <CardDescription className="text-base">Perfect for getting started</CardDescription>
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
                    <CheckCircle2 className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                    <span className="text-sm">{feature}</span>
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

          {/* Premium Plan */}
          <Card className="relative border-primary bg-gradient-to-b from-primary/10 to-background hover-elevate scale-105 shadow-lg shadow-primary/20" data-testid="card-plan-premium">
            <div className="absolute -top-4 left-1/2 -translate-x-1/2">
              <Badge className="bg-primary text-primary-foreground px-4 py-1 animate-pulse-glow">
                Most Popular
              </Badge>
            </div>
            <CardHeader className="text-center pb-8 pt-8">
              <div className="mx-auto mb-4 p-3 rounded-full bg-primary/20 w-fit">
                <Crown className="h-8 w-8 text-primary" />
              </div>
              <CardTitle className="text-2xl mb-2">Premium</CardTitle>
              <div className="mb-4">
                <span className="text-5xl font-bold text-primary">$10</span>
                <span className="text-muted-foreground">/month</span>
              </div>
              <CardDescription className="text-base">For serious enthusiasts</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <ul className="space-y-3">
                {[
                  "Unlimited vehicles",
                  "EVO AI Assistant access",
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

          {/* Diamond Plan */}
          <Card className="relative border-accent bg-gradient-to-b from-accent/10 to-background hover-elevate" data-testid="card-plan-diamond">
            <CardHeader className="text-center pb-8">
              <div className="mx-auto mb-4 p-3 rounded-full bg-accent/20 w-fit">
                <Gem className="h-8 w-8 text-accent" />
              </div>
              <CardTitle className="text-2xl mb-2">Diamond</CardTitle>
              <div className="mb-4">
                <span className="text-5xl font-bold text-accent">$15</span>
                <span className="text-muted-foreground">/month</span>
              </div>
              <CardDescription className="text-base">For professionals & fleets</CardDescription>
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
        </div>

        {/* Pricing Note */}
        <div className="text-center mt-12">
          <p className="text-sm text-muted-foreground">
            All plans include secure data storage and regular updates. Cancel anytime.
          </p>
        </div>
      </div>

      {/* CTA Section */}
      <div className="container mx-auto px-6 py-24">
        <div className="relative rounded-2xl overflow-hidden border border-primary/20">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-accent/10 to-primary/10" />
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 50% 50%, rgba(0, 212, 255, 0.1) 0%, transparent 50%)`,
          }} />
          
          <div className="relative z-10 p-16 text-center">
            <div className="inline-flex p-4 rounded-full bg-primary/10 mb-6">
              <Zap className="h-12 w-12 text-primary" />
            </div>
            <h2 className="text-4xl md:text-5xl font-bold mb-4">Ready for the Future?</h2>
            <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
              Join thousands of drivers using AI-powered intelligence for smarter vehicle maintenance.
            </p>
            <Button
              size="lg"
              onClick={handleLogin}
              className="text-lg px-12 h-14 glow-primary"
              data-testid="button-cta-login"
            >
              <Sparkles className="mr-2 h-5 w-5" />
              Start Free Today
            </Button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-primary/10 mt-16 bg-card/30 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-12">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-primary/10">
                <Car className="h-5 w-5 text-primary" />
              </div>
              <span className="font-bold text-lg">AutoRAI</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2025 AutoRAI. Powered by AI. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
