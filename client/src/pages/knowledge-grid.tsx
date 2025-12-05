import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLocation } from "wouter";
import { Layers, Rocket, Battery, Calendar, Wrench, ChevronRight } from "lucide-react";

export default function KnowledgeGrid() {
  const [, navigate] = useLocation();

  const categories = [
    {
      title: "Parts Finder",
      subtitle: "Explore 1000+ automotive components across 20+ systems",
      description: "Detailed specifications, performance data, and maintenance guides",
      icon: Layers,
      route: "/vizo-knowledge-grid?tab=categories",
      color: "from-blue-500/20 to-cyan-500/20",
      borderColor: "border-blue-500/30",
      testid: "card-parts-finder"
    },
    {
      title: "Performance Education",
      subtitle: "Learn sports car performance metrics and track driving",
      description: "HP, torque, power-to-weight ratios, and racing techniques",
      icon: Rocket,
      route: "/vizo-knowledge-grid?tab=performance",
      color: "from-red-500/20 to-orange-500/20",
      borderColor: "border-red-500/30",
      testid: "card-performance"
    },
    {
      title: "EV Technology",
      subtitle: "Master electric and hybrid vehicle systems",
      description: "Battery management, HV systems, and regenerative braking",
      icon: Battery,
      route: "/vizo-knowledge-grid?tab=ev-tech",
      color: "from-green-500/20 to-emerald-500/20",
      borderColor: "border-green-500/30",
      testid: "card-ev-tech"
    },
    {
      title: "Maintenance Intervals",
      subtitle: "Service schedules by vehicle type and component",
      description: "Gas, hybrid, EV, and performance maintenance plans",
      icon: Calendar,
      route: "/vizo-knowledge-grid?tab=maintenance",
      color: "from-amber-500/20 to-yellow-500/20",
      borderColor: "border-amber-500/30",
      testid: "card-maintenance"
    },
    {
      title: "Car Modification Hub",
      subtitle: "Learn tuning, performance upgrades, mods, and styling",
      description: "Engine mods, suspension, aero, brakes, and HP gain calculator",
      icon: Wrench,
      route: "/modifications",
      color: "from-purple-500/20 to-pink-500/20",
      borderColor: "border-purple-500/30",
      testid: "card-modifications"
    }
  ];

  return (
    <div className="min-h-screen p-6 space-y-8">
      {/* Header */}
      <div className="space-y-4">
        <h1 className="text-4xl font-bold text-white">Knowledge Grid</h1>
        <p className="text-gray-400 text-lg">Comprehensive automotive education and modification guides</p>
      </div>

      {/* Category Tiles Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        {categories.map((category) => {
          const Icon = category.icon;
          return (
            <Card
              key={category.title}
              className={`cursor-pointer hover-elevate transition-all bg-gradient-to-br ${category.color} border-2 ${category.borderColor}`}
              onClick={() => navigate(category.route)}
              data-testid={category.testid}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between gap-2">
                  <Icon className="h-6 w-6 text-accent flex-shrink-0" />
                  <ChevronRight className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                </div>
                <CardTitle className="text-lg mt-2">{category.title}</CardTitle>
                <CardDescription className="text-xs">{category.subtitle}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground">{category.description}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Call to Action */}
      <div className="bg-gradient-to-r from-cyan-500/10 via-purple-500/10 to-pink-500/10 border border-cyan-500/30 rounded-2xl p-8 space-y-4">
        <h2 className="text-2xl font-bold text-white">Ready to Dive Deep?</h2>
        <p className="text-gray-300">Start with any knowledge category above. Each section provides comprehensive information, interactive tools, and detailed guides to master your vehicle's systems.</p>
      </div>
    </div>
  );
}
