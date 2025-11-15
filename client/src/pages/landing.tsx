import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Car, Wrench, History, BarChart3, CheckCircle2, Zap } from "lucide-react";

export default function Landing() {
  const handleLogin = () => {
    window.location.href = "/api/login";
  };

  const features = [
    {
      icon: Car,
      title: "Multi-Vehicle Support",
      description: "Track maintenance for all your gas and electric vehicles in one place.",
    },
    {
      icon: Wrench,
      title: "Comprehensive Parts Catalog",
      description: "Access a complete catalog of 300+ car parts organized by category.",
    },
    {
      icon: History,
      title: "Complete Service History",
      description: "Keep detailed records of all maintenance, repairs, and inspections.",
    },
    {
      icon: BarChart3,
      title: "Dashboard & Analytics",
      description: "Track upcoming maintenance and view your vehicle statistics.",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      {/* Hero Section */}
      <div className="container mx-auto px-6 py-16 md:py-24">
        <div className="text-center max-w-3xl mx-auto space-y-8">
          <div className="flex justify-center">
            <Car className="h-16 w-16 text-primary" />
          </div>
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
            Track Every Mile,{" "}
            <span className="text-primary">Every Service</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground">
            The complete maintenance tracker for gas and electric vehicles. Never miss a service, track every part, and keep your vehicles running smoothly.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              size="lg"
              onClick={handleLogin}
              className="text-base px-8"
              data-testid="button-login"
            >
              Get Started
            </Button>
            <Button
              size="lg"
              variant="outline"
              className="text-base px-8"
              data-testid="button-learn-more"
            >
              Learn More
            </Button>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="container mx-auto px-6 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Everything You Need to Manage Your Vehicles
          </h2>
          <p className="text-muted-foreground text-lg">
            Professional-grade maintenance tracking for car enthusiasts and everyday drivers.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => (
            <Card key={index} className="hover-elevate">
              <CardHeader>
                <feature.icon className="h-10 w-10 text-primary mb-4" />
                <CardTitle className="text-lg">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm">
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Benefits Section */}
      <div className="container mx-auto px-6 py-16">
        <Card className="bg-card/50 backdrop-blur">
          <CardHeader className="text-center pb-12">
            <CardTitle className="text-3xl mb-4">Why AutoTrack?</CardTitle>
            <CardDescription className="text-lg">
              Built for both gas and electric vehicle owners who care about maintenance
            </CardDescription>
          </CardHeader>
          <CardContent className="pb-12">
            <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
              {[
                "Track maintenance for unlimited vehicles",
                "Never miss scheduled service dates",
                "Maintain detailed cost records",
                "Access 300+ parts catalog",
                "View complete service history",
                "Monitor vehicle mileage",
              ].map((benefit, index) => (
                <div key={index} className="flex items-start gap-3">
                  <CheckCircle2 className="h-6 w-6 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-base">{benefit}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* CTA Section */}
      <div className="container mx-auto px-6 py-16">
        <div className="bg-gradient-to-r from-primary/10 to-primary/5 rounded-xl p-12 text-center">
          <Zap className="h-12 w-12 text-primary mx-auto mb-6" />
          <h2 className="text-3xl font-bold mb-4">Ready to Get Started?</h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join thousands of vehicle owners who trust AutoTrack to manage their maintenance schedules.
          </p>
          <Button
            size="lg"
            onClick={handleLogin}
            className="text-base px-12"
            data-testid="button-cta-login"
          >
            Start Tracking Today
          </Button>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t mt-16">
        <div className="container mx-auto px-6 py-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-2">
              <Car className="h-5 w-5 text-primary" />
              <span className="font-semibold">AutoTrack</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2025 AutoTrack. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
