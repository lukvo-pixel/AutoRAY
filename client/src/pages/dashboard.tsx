import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Car, Wrench, Calendar, TrendingUp, Plus, ArrowRight, Zap, Bot, Sparkles, Activity, Gauge, DollarSign, BarChart3, Flame, ExternalLink, Video, Play, Eye, Music } from "lucide-react";
import { SiTiktok, SiInstagram, SiYoutube } from "react-icons/si";
import { Link } from "wouter";
import type { Vehicle, MaintenanceRecord } from "@shared/schema";
import { Badge } from "@/components/ui/badge";
import { format, subMonths, startOfMonth } from "date-fns";
import { CarHologramViewer } from "@/components/car-hologram-viewer";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts";

export default function Dashboard() {
  const { data: vehicles, isLoading: vehiclesLoading } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles"],
  });

  const { data: recentMaintenance, isLoading: maintenanceLoading } = useQuery<MaintenanceRecord[]>({
    queryKey: ["/api/maintenance/recent"],
  });

  const stats = {
    totalVehicles: vehicles?.length || 0,
    servicesThisMonth: 0,
    nextServiceDue: null,
    totalMileage: vehicles?.reduce((sum, v) => sum + v.currentMileage, 0) || 0,
  };

  const statCards = [
    { 
      title: "Total Vehicles", 
      value: stats.totalVehicles, 
      icon: Car, 
      color: "primary",
      gradient: "from-primary/20 via-primary/10 to-primary/5",
      description: "Registered vehicles",
      accentColor: "bg-primary"
    },
    { 
      title: "Services This Month", 
      value: stats.servicesThisMonth, 
      icon: Wrench, 
      color: "accent",
      gradient: "from-accent/20 via-accent/10 to-accent/5",
      description: "Completed services",
      accentColor: "bg-accent"
    },
    { 
      title: "Next Service Due", 
      value: "--", 
      icon: Calendar, 
      color: "chart-2",
      gradient: "from-chart-2/20 via-chart-2/10 to-chart-2/5",
      description: "No upcoming services",
      accentColor: "bg-chart-2"
    },
    { 
      title: "Total Mileage", 
      value: stats.totalMileage.toLocaleString(), 
      icon: TrendingUp, 
      color: "purple-500",
      gradient: "from-purple-500/20 via-purple-500/10 to-purple-500/5",
      description: "Across all vehicles",
      accentColor: "bg-purple-500"
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header with EvoSync presence */}
      <div className="relative overflow-hidden rounded-2xl border border-primary/20 p-8 bg-gradient-to-br from-primary/10 via-purple-500/5 to-background">
        <div className="absolute -top-20 -right-20 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl" />
        
        <div className="relative z-10 flex items-start justify-between gap-6 flex-wrap">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <div className="relative">
                <Bot className="h-12 w-12 text-purple-500" />
                <div className="absolute -bottom-1 -right-1 h-3 w-3 bg-primary rounded-full animate-pulse" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-foreground via-primary to-purple-500 bg-clip-text text-transparent">
                  Command Center
                </h1>
                <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-1">
                  <Activity className="h-3.5 w-3.5 text-primary animate-pulse" />
                  EvoSync monitoring your fleet in real-time
                </p>
              </div>
            </div>
            <p className="text-muted-foreground text-lg max-w-2xl">
              Real-time overview of your fleet powered by advanced AI analytics and predictive maintenance intelligence
            </p>
          </div>
          
          <div className="flex flex-col gap-3">
            <Button asChild className="bg-gradient-to-r from-purple-500 to-primary hover-elevate shadow-lg shadow-primary/20">
              <Link href="/ai-assistant">
                <Sparkles className="h-4 w-4 mr-2" />
                Talk to EvoSync
              </Link>
            </Button>
            <Button asChild variant="outline" className="border-primary/30 hover-elevate">
              <Link href="/car-hologram">
                <Gauge className="h-4 w-4 mr-2" />
                3D Hologram
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Quick Stats - Enhanced with AI indicators */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((stat, index) => (
          <Card 
            key={index} 
            className="hover-elevate backdrop-blur-sm relative overflow-hidden group border-primary/10"
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${stat.gradient} opacity-80`} />
            <div className="absolute inset-0 bg-gradient-to-br from-background/0 via-background/0 to-background/80" />
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-gradient-to-br from-primary/20 to-transparent rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            
            {/* AI Status Indicator */}
            <div className="absolute top-3 right-3 z-10">
              <div className="relative">
                <Bot className={`h-3 w-3 ${stat.color === "primary" ? "text-primary" : stat.color === "accent" ? "text-accent" : stat.color === "chart-2" ? "text-chart-2" : "text-purple-500"} opacity-40`} />
                <div className={`absolute inset-0 ${stat.accentColor} rounded-full blur-sm opacity-50 animate-pulse`} />
              </div>
            </div>
            
            <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2 relative z-10">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <div className={`p-2.5 rounded-xl bg-gradient-to-br ${stat.gradient} border ${
                stat.color === "primary" ? "border-primary/20" :
                stat.color === "accent" ? "border-accent/20" :
                stat.color === "chart-2" ? "border-chart-2/20" :
                "border-purple-500/20"
              } shadow-lg`}>
                <stat.icon className={`h-5 w-5 ${
                  stat.color === "primary" ? "text-primary" :
                  stat.color === "accent" ? "text-accent" :
                  stat.color === "chart-2" ? "text-chart-2" :
                  "text-purple-500"
                }`} />
              </div>
            </CardHeader>
            <CardContent className="relative z-10">
              {(index === 0 || index === 3) && vehiclesLoading ? (
                <Skeleton className="h-10 w-20" />
              ) : index === 1 && maintenanceLoading ? (
                <Skeleton className="h-10 w-20" />
              ) : (
                <>
                  <div 
                    className="text-3xl font-bold font-mono mb-1 bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent" 
                    data-testid={index === 0 ? "stat-total-vehicles" : index === 1 ? "stat-services-month" : index === 3 ? "stat-total-mileage" : undefined}
                  >
                    {stat.value}
                  </div>
                  <p className="text-xs text-muted-foreground flex items-center gap-1">
                    {stat.description}
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 3D Hologram Visualization */}
      <Card className="border-primary/20 bg-black/40 backdrop-blur-sm relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-purple-500/10 to-transparent" />
        <div className="absolute -top-20 -right-20 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse" />
        
        <CardHeader className="relative z-10">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Gauge className="h-5 w-5 text-primary" />
                <CardTitle className="text-xl bg-gradient-to-r from-primary via-purple-500 to-primary bg-clip-text text-transparent">
                  3D Hologram Preview
                </CardTitle>
              </div>
              <CardDescription>
                Real-time interactive visualization powered by EvoSync
              </CardDescription>
            </div>
            <Button asChild variant="outline" className="border-primary/30 hover-elevate" size="sm">
              <Link href="/car-hologram">
                <Sparkles className="h-4 w-4 mr-2" />
                Full View
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="relative z-10">
          <div className="relative w-full h-96 rounded-xl overflow-hidden border border-primary/20 bg-black shadow-2xl shadow-primary/10">
            <CarHologramViewer 
              className="w-full h-full"
              autoRotate={true}
            />
            <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between bg-black/60 backdrop-blur-md border border-primary/20 rounded-lg p-3">
              <div className="flex items-center gap-2">
                <div className="h-2 w-2 bg-primary rounded-full animate-pulse" />
                <span className="text-xs font-medium text-primary/90">HOLOGRAM ACTIVE</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Bot className="h-3 w-3 text-purple-500" />
                <span>AI Analysis Ready</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Analytics & Insights Graphs */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Maintenance Cost Trends */}
        <Card className="border-primary/10 hover-elevate relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent" />
          <CardHeader className="relative z-10">
            <div className="flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-primary" />
              <CardTitle>Maintenance Cost Trends</CardTitle>
              <Badge variant="outline" className="border-purple-500/30 text-purple-500 text-xs ml-auto">
                <Bot className="h-2.5 w-2.5 mr-1" />
                AI Insights
              </Badge>
            </div>
            <CardDescription>
              Track your maintenance spending over time
            </CardDescription>
          </CardHeader>
          <CardContent className="relative z-10">
            {maintenanceLoading ? (
              <Skeleton className="h-64 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={250}>
                <AreaChart data={(() => {
                  // Generate complete 6-month data with zero-fill for empty months
                  const now = new Date();
                  const months = Array.from({ length: 6 }, (_, i) => {
                    const date = startOfMonth(subMonths(now, 5 - i));
                    const monthKey = format(date, "MMM yyyy");
                    const monthName = format(date, "MMM");
                    
                    // Filter records for this specific month
                    const monthRecords = (recentMaintenance || []).filter(r => {
                      const recordDate = new Date(r.date);
                      return format(recordDate, "MMM yyyy") === monthKey;
                    });
                    
                    // Calculate totals (defaults to 0 if no records)
                    const cost = monthRecords.reduce((sum, r) => sum + (r.cost || 0), 0);
                    const count = monthRecords.length;
                    
                    return { month: monthName, cost: Math.round(cost * 100) / 100, count };
                  });
                  return months;
                })()}>
                  <defs>
                    <linearGradient id="costGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                  <XAxis 
                    dataKey="month" 
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={12}
                    tickLine={false}
                  />
                  <YAxis 
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={12}
                    tickLine={false}
                    tickFormatter={(value) => `$${value}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                    }}
                    labelStyle={{ color: "hsl(var(--foreground))", fontWeight: 600 }}
                    formatter={(value: number) => [`$${value.toFixed(2)}`, "Cost"]}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="cost" 
                    stroke="hsl(var(--primary))" 
                    strokeWidth={2}
                    fill="url(#costGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* Service Frequency */}
        <Card className="border-accent/10 hover-elevate relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent" />
          <CardHeader className="relative z-10">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-5 w-5 text-accent" />
              <CardTitle>Service Frequency</CardTitle>
              <Badge variant="outline" className="border-purple-500/30 text-purple-500 text-xs ml-auto">
                <Bot className="h-2.5 w-2.5 mr-1" />
                AI Tracked
              </Badge>
            </div>
            <CardDescription>
              Monthly maintenance service count
            </CardDescription>
          </CardHeader>
          <CardContent className="relative z-10">
            {maintenanceLoading ? (
              <Skeleton className="h-64 w-full" />
            ) : (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={(() => {
                  // Generate complete 6-month data with zero-fill for empty months
                  const now = new Date();
                  const months = Array.from({ length: 6 }, (_, i) => {
                    const date = startOfMonth(subMonths(now, 5 - i));
                    const monthKey = format(date, "MMM yyyy");
                    const monthName = format(date, "MMM");
                    
                    // Count services for this specific month (defaults to 0)
                    const services = (recentMaintenance || []).filter(r => {
                      const recordDate = new Date(r.date);
                      return format(recordDate, "MMM yyyy") === monthKey;
                    }).length;
                    
                    return { month: monthName, services };
                  });
                  return months;
                })()}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
                  <XAxis 
                    dataKey="month" 
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={12}
                    tickLine={false}
                  />
                  <YAxis 
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={12}
                    tickLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      borderRadius: "8px",
                      boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                    }}
                    labelStyle={{ color: "hsl(var(--foreground))", fontWeight: 600 }}
                    formatter={(value: number) => [value, "Services"]}
                  />
                  <Bar 
                    dataKey="services" 
                    fill="hsl(var(--accent))" 
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions & Recent Activity */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="border-primary/10 hover-elevate relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent" />
          <CardHeader className="relative z-10">
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              <CardTitle>Quick Actions</CardTitle>
            </div>
            <CardDescription>
              Common tasks to manage your vehicles
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 relative z-10">
            <Button asChild className="w-full justify-start hover-elevate bg-gradient-to-r from-primary to-primary/90 shadow-md shadow-primary/20" data-testid="button-add-vehicle">
              <Link href="/vehicles/new">
                <Plus className="h-4 w-4 mr-2" />
                Add New Vehicle
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start hover-elevate border-primary/20" data-testid="button-log-maintenance">
              <Link href="/maintenance/new">
                <Wrench className="h-4 w-4 mr-2" />
                Log Maintenance
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start hover-elevate border-purple-500/20 bg-gradient-to-r from-purple-500/5 to-transparent">
              <Link href="/ai-assistant">
                <Bot className="h-4 w-4 mr-2 text-purple-500" />
                Ask EvoSync for Help
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-primary/10 hover-elevate relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent" />
          <CardHeader className="relative z-10">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-accent" />
              <CardTitle>Recent Activity</CardTitle>
            </div>
            <CardDescription>
              Latest maintenance records
            </CardDescription>
          </CardHeader>
          <CardContent className="relative z-10">
            {maintenanceLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : recentMaintenance && recentMaintenance.length > 0 ? (
              <div className="space-y-3">
                {recentMaintenance.slice(0, 4).map((record) => (
                  <div
                    key={record.id}
                    className="flex items-center justify-between p-3 rounded-lg border border-border/50 hover-elevate bg-gradient-to-r from-background to-primary/5"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{record.partName}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(record.date), "MMM d, yyyy")} • {record.mileage.toLocaleString()} mi
                      </p>
                    </div>
                    <Badge variant="outline" className="border-primary/20">{record.serviceType}</Badge>
                  </div>
                ))}
                <Button asChild variant="ghost" className="w-full hover-elevate" data-testid="button-view-all-history">
                  <Link href="/history">
                    View All History
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="relative inline-block mb-4">
                  <Wrench className="h-12 w-12 text-muted-foreground" />
                  <div className="absolute -inset-2 bg-primary/20 rounded-full blur-xl" />
                </div>
                <p className="text-sm text-muted-foreground mb-1">No maintenance records yet</p>
                <p className="text-xs text-muted-foreground/60 mb-4">EvoSync will track your service history automatically</p>
                <Button asChild variant="outline" className="mt-2 hover-elevate" size="sm" data-testid="button-add-first-maintenance">
                  <Link href="/maintenance/new">
                    <Plus className="h-4 w-4 mr-2" />
                    Add First Record
                  </Link>
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Trending Cars on Social Media */}
      <Card className="border-primary/10 bg-card/50 backdrop-blur-sm relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-destructive/5 via-primary/5 to-accent/5" />
        <div className="absolute -top-20 left-20 w-96 h-96 bg-destructive/10 rounded-full blur-3xl animate-pulse" />
        
        <CardHeader className="relative z-10">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Flame className="h-5 w-5 text-destructive" />
                <CardTitle className="text-xl bg-gradient-to-r from-destructive via-primary to-accent bg-clip-text text-transparent">
                  Trending on Social Media
                </CardTitle>
              </div>
              <CardDescription>
                Hottest cars on TikTok, Instagram, and YouTube right now
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Badge variant="outline" className="border-destructive/30 text-destructive">
                <Flame className="h-3 w-3 mr-1" />
                Live Trends
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="relative z-10">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                model: "2025 Toyota Camry XSE",
                reason: "Viral car transition videos",
                platforms: ["tiktok"],
                hashtag: "#2025camry",
                views: "2.4M",
                color: "from-primary/20 to-primary/5",
                border: "border-l-primary"
              },
              {
                model: "Tesla Model 3",
                reason: "EV lifestyle & sustainability",
                platforms: ["tiktok", "instagram"],
                hashtag: "#teslamodel3",
                views: "8.7M",
                color: "from-chart-2/20 to-chart-2/5",
                border: "border-l-chart-2"
              },
              {
                model: "BMW M4",
                reason: "Performance car edits",
                platforms: ["instagram", "youtube"],
                hashtag: "#bmwm4",
                views: "12.3M",
                color: "from-accent/20 to-accent/5",
                border: "border-l-accent"
              },
              {
                model: "Nissan GT-R R34",
                reason: "JDM culture & nostalgia",
                platforms: ["tiktok", "instagram", "youtube"],
                hashtag: "#r34",
                views: "45.6M",
                color: "from-destructive/20 to-destructive/5",
                border: "border-l-destructive"
              },
              {
                model: "2025 Honda Civic Hybrid",
                reason: "New car reveals & reviews",
                platforms: ["tiktok"],
                hashtag: "#2025civic",
                views: "1.8M",
                color: "from-purple-500/20 to-purple-500/5",
                border: "border-l-purple-500"
              },
              {
                model: "Mercedes-Benz G63 AMG",
                reason: "Luxury lifestyle content",
                platforms: ["instagram", "youtube"],
                hashtag: "#g63",
                views: "18.9M",
                color: "from-primary/20 to-primary/5",
                border: "border-l-primary"
              },
            ].map((trend, index) => (
              <Card 
                key={index}
                className={`hover-elevate border-l-4 ${trend.border} bg-gradient-to-br ${trend.color} relative overflow-hidden group`}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-background/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="absolute -top-10 -right-10 w-32 h-32 bg-destructive/10 rounded-full blur-2xl opacity-0 group-hover:opacity-100 transition-opacity" />
                
                <CardHeader className="pb-3 relative z-10">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-sm font-bold truncate flex items-center gap-1.5">
                        <Flame className="h-3.5 w-3.5 text-destructive flex-shrink-0" />
                        {trend.model}
                      </CardTitle>
                      <CardDescription className="text-xs mt-1.5 line-clamp-2">
                        {trend.reason}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="relative z-10 space-y-3">
                  <div className="flex items-center gap-2 flex-wrap">
                    {trend.platforms.map((platform) => {
                      const Icon = platform === "tiktok" ? SiTiktok : platform === "instagram" ? SiInstagram : SiYoutube;
                      return (
                        <Badge 
                          key={platform} 
                          variant="outline" 
                          className={`text-[10px] px-1.5 py-0.5 ${
                            platform === "tiktok" 
                              ? "border-destructive/30 text-destructive" 
                              : platform === "instagram"
                              ? "border-accent/30 text-accent"
                              : "border-destructive/30 text-destructive"
                          }`}
                        >
                          <Icon className="h-2.5 w-2.5 mr-1" />
                          {platform}
                        </Badge>
                      );
                    })}
                  </div>
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <TrendingUp className="h-3 w-3 text-destructive" />
                      <span className="font-mono font-bold text-foreground">{trend.views}</span>
                      <span>views</span>
                    </div>
                    <span className="text-primary font-mono text-[10px]">{trend.hashtag}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          
          <div className="mt-6 p-4 rounded-lg border border-primary/20 bg-gradient-to-r from-primary/5 to-accent/5">
            <div className="flex items-start gap-3">
              <Bot className="h-5 w-5 text-purple-500 flex-shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium mb-1">EvoSync Trend Analysis</p>
                <p className="text-xs text-muted-foreground">
                  JDM classics like the R34 GT-R are dominating social media with 45.6M+ views. 
                  Electric vehicles and new 2025 models are gaining massive traction. 
                  Want to explore these trending cars? Check out our Car Finder!
                </p>
              </div>
              <Button asChild size="sm" variant="outline" className="border-primary/30 hover-elevate flex-shrink-0">
                <Link href="/car-finder">
                  <ExternalLink className="h-3 w-3 mr-1" />
                  Explore
                </Link>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Car Reels & Edits */}
      <Card className="border-primary/10 bg-card/50 backdrop-blur-sm relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-accent/5 via-destructive/5 to-primary/5" />
        <div className="absolute -top-20 right-20 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-pulse" />
        
        <CardHeader className="relative z-10">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Video className="h-5 w-5 text-accent" />
                <CardTitle className="text-xl bg-gradient-to-r from-accent via-destructive to-primary bg-clip-text text-transparent">
                  Reels
                </CardTitle>
              </div>
              <CardDescription>
                Viral car edits and cinematic content from top creators
              </CardDescription>
            </div>
            <Badge variant="outline" className="border-accent/30 text-accent">
              <Music className="h-3 w-3 mr-1" />
              Phonk Edits
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="relative z-10">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[
              {
                title: "BMW M4 Phonk Edit",
                car: "BMW M4 Competition",
                creator: "@rift.clb",
                sound: "9mm (Slowed + Reverb)",
                views: "2.8M",
                platform: "tiktok",
                thumbnail: "linear-gradient(135deg, #1e40af 0%, #7c3aed 100%)",
                duration: "0:24",
                hashtags: "#bmw #m4 #phonk",
                url: "https://www.tiktok.com/@rift.clb/video/7480942123282337066"
              },
              {
                title: "GTR + Supra + BMW Mix",
                car: "JDM Legends Compilation",
                creator: "@e30princesss",
                sound: "Tokyo Drift (Phonk Remix)",
                views: "5.1M",
                platform: "tiktok",
                thumbnail: "linear-gradient(135deg, #dc2626 0%, #000000 100%)",
                duration: "1:02",
                hashtags: "#gtr #supra #bmw",
                url: "https://www.tiktok.com/@e30princesss/video/7538054423596043542"
              },
              {
                title: "Supra MK4 4K Cinematic",
                car: "Toyota Supra MK4",
                creator: "@swxft.404",
                sound: "MONTAGEM ALUCINANTE",
                views: "8.7M",
                platform: "tiktok",
                thumbnail: "linear-gradient(135deg, #f97316 0%, #fbbf24 100%)",
                duration: "0:18",
                hashtags: "#supra #mk4 #4k",
                url: "https://www.tiktok.com/@swxft.404/video/7267126919009733921"
              },
              {
                title: "McLaren P1 Compilation",
                car: "McLaren P1",
                creator: "@john.clips",
                sound: "LAZA - RXTVATE",
                views: "4.2M",
                platform: "tiktok",
                thumbnail: "linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%)",
                duration: "0:35",
                hashtags: "#mclaren #p1 #hypercar",
                url: "https://www.tiktok.com/@john.clips/video/7433230354716167467"
              },
              {
                title: "BMW M4 Adrenaline",
                car: "BMW M4 F82",
                creator: "Instagram Reels",
                sound: "Phonk Adrenaline Mix",
                views: "1.2M",
                platform: "instagram",
                thumbnail: "linear-gradient(135deg, #1e3a8a 0%, #ec4899 100%)",
                duration: "0:30",
                hashtags: "#bmw #m4 #adrenaline",
                url: "https://www.instagram.com/reel/DHUKEsLSKwu/"
              },
              {
                title: "McLaren P1 Remnant Media",
                car: "McLaren P1 Supercar",
                creator: "@db.caredits",
                sound: "VEM VEM EXTREME SLOWED",
                views: "3.1M",
                platform: "tiktok",
                thumbnail: "linear-gradient(135deg, #22c55e 0%, #0ea5e9 100%)",
                duration: "0:25",
                hashtags: "#mclaren #p1 #supercar",
                url: "https://www.tiktok.com/@db.caredits/video/7422650467118894343"
              },
            ].map((reel, index) => (
              <Card 
                key={index}
                className="hover-elevate bg-gradient-to-br from-card to-card/50 relative overflow-hidden group border-accent/20"
                data-testid={`card-reel-${index}`}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-background/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                
                {/* Video Thumbnail */}
                <div 
                  className="relative w-full h-48 overflow-hidden"
                  style={{ background: reel.thumbnail }}
                >
                  <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] group-hover:backdrop-blur-[1px] transition-all" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-16 h-16 rounded-full bg-primary/90 backdrop-blur-sm flex items-center justify-center group-hover:scale-110 transition-transform shadow-2xl shadow-primary/50">
                      <Play className="h-8 w-8 text-background ml-1" fill="currentColor" />
                    </div>
                  </div>
                  
                  {/* Duration Badge */}
                  <div className="absolute bottom-2 right-2">
                    <Badge variant="secondary" className="bg-black/80 backdrop-blur-sm text-white border-0 text-xs font-mono">
                      {reel.duration}
                    </Badge>
                  </div>
                  
                  {/* Platform Badge */}
                  <div className="absolute top-2 left-2">
                    <Badge 
                      variant="outline" 
                      className={`text-xs ${
                        reel.platform === "tiktok" 
                          ? "border-destructive/60 text-destructive bg-destructive/10" 
                          : reel.platform === "instagram"
                          ? "border-accent/60 text-accent bg-accent/10"
                          : "border-destructive/60 text-destructive bg-destructive/10"
                      } backdrop-blur-sm`}
                    >
                      {reel.platform === "tiktok" && <SiTiktok className="h-3 w-3 mr-1" />}
                      {reel.platform === "instagram" && <SiInstagram className="h-3 w-3 mr-1" />}
                      {reel.platform === "youtube" && <SiYoutube className="h-3 w-3 mr-1" />}
                      {reel.platform}
                    </Badge>
                  </div>
                </div>
                
                <CardHeader className="pb-3 relative z-10">
                  <CardTitle className="text-sm font-bold line-clamp-1">
                    {reel.title}
                  </CardTitle>
                  <CardDescription className="text-xs line-clamp-1">
                    {reel.car}
                  </CardDescription>
                </CardHeader>
                
                <CardContent className="relative z-10 space-y-3">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Music className="h-3 w-3 text-accent" />
                    <span className="truncate">{reel.sound}</span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <Eye className="h-3 w-3 text-primary" />
                      <span className="font-mono font-bold text-foreground">{reel.views}</span>
                    </div>
                    <span className="text-[10px] text-muted-foreground">{reel.creator}</span>
                  </div>
                  
                  <div className="text-[10px] text-primary font-mono">
                    {reel.hashtags}
                  </div>
                  
                  <Button 
                    asChild
                    size="sm" 
                    className="w-full mt-2 bg-primary/10 hover:bg-primary/20 border border-primary/30"
                  >
                    <a 
                      href={reel.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid={`button-watch-reel-${index}`}
                    >
                      <Play className="h-3 w-3 mr-1" />
                      Watch on {reel.platform === "tiktok" ? "TikTok" : reel.platform === "instagram" ? "Instagram" : "YouTube"}
                      <ExternalLink className="h-3 w-3 ml-1" />
                    </a>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
          
          <div className="mt-6 p-4 rounded-lg border border-accent/20 bg-gradient-to-r from-accent/5 to-primary/5">
            <div className="flex items-start gap-3">
              <Bot className="h-5 w-5 text-purple-500 flex-shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium mb-1">EvoSync Content Analysis</p>
                <p className="text-xs text-muted-foreground">
                  Phonk edits are dominating car content with BMW M4, GTR R35, and Supra MK4 leading the pack. 
                  4K cinematic videos and slowed music remixes are getting millions of views. 
                  Click "Watch" to discover these trending car edits on TikTok, Instagram, and YouTube!
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* My Fleet - Enhanced with AI insights */}
      <Card className="border-primary/10 bg-card/50 backdrop-blur-sm relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-purple-500/5 to-transparent" />
        <div className="absolute -top-20 right-20 w-64 h-64 bg-primary/10 rounded-full blur-3xl" />
        
        <CardHeader className="flex flex-row items-center justify-between gap-2 flex-wrap relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Car className="h-5 w-5 text-primary" />
              <CardTitle className="text-xl">My Fleet</CardTitle>
              <Badge variant="outline" className="border-purple-500/30 text-purple-500 text-xs">
                <Bot className="h-2.5 w-2.5 mr-1" />
                AI Monitored
              </Badge>
            </div>
            <CardDescription>
              Manage your vehicle collection with AI-powered insights
            </CardDescription>
          </div>
          <Button asChild size="sm" className="hover-elevate shadow-md shadow-primary/20" data-testid="button-view-all-vehicles">
            <Link href="/vehicles">
              View All
              <ArrowRight className="h-4 w-4 ml-2" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent className="relative z-10">
          {vehiclesLoading ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Skeleton className="h-36" />
              <Skeleton className="h-36" />
              <Skeleton className="h-36" />
            </div>
          ) : vehicles && vehicles.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {vehicles.slice(0, 3).map((vehicle) => (
                <Card 
                  key={vehicle.id} 
                  className={`hover-elevate border-l-4 relative overflow-hidden group ${
                    vehicle.vehicleType === "electric" 
                      ? "border-l-chart-2 bg-gradient-to-br from-chart-2/10 to-transparent" 
                      : "border-l-primary bg-gradient-to-br from-primary/10 to-transparent"
                  }`}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-background/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <div className="absolute top-2 right-2 z-10">
                    <Bot className={`h-3 w-3 ${vehicle.vehicleType === "electric" ? "text-chart-2" : "text-primary"} opacity-40 animate-pulse`} />
                  </div>
                  
                  <CardHeader className="pb-3 relative z-10">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-base truncate flex items-center gap-2">
                          {vehicle.nickname || `${vehicle.year} ${vehicle.make} ${vehicle.model}`}
                          {vehicle.vehicleType === "electric" && <Zap className="h-3.5 w-3.5 text-chart-2" />}
                        </CardTitle>
                        {vehicle.nickname && (
                          <CardDescription className="text-xs truncate mt-1">
                            {vehicle.year} {vehicle.make} {vehicle.model}
                          </CardDescription>
                        )}
                      </div>
                      <Badge 
                        variant={vehicle.vehicleType === "electric" ? "default" : "secondary"}
                        className={vehicle.vehicleType === "electric" ? "bg-chart-2/20 text-chart-2 border-chart-2/30" : ""}
                      >
                        {vehicle.vehicleType === "electric" ? "EV" : "GAS"}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="relative z-10">
                    <div className="flex items-baseline gap-2 mb-2">
                      <span className="text-2xl font-mono font-bold">
                        {vehicle.currentMileage.toLocaleString()}
                      </span>
                      <span className="text-sm text-muted-foreground">miles</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Activity className="h-3 w-3 text-primary" />
                      <span>EvoSync tracking health</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <div className="relative inline-block mb-6">
                <div className="absolute inset-0 bg-gradient-to-r from-primary/30 via-purple-500/20 to-primary/30 blur-3xl animate-pulse" />
                <Car className="relative h-24 w-24 text-primary mx-auto" />
              </div>
              <h3 className="text-2xl font-semibold mb-2 bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                No vehicles yet
              </h3>
              <p className="text-sm text-muted-foreground mb-2 max-w-sm mx-auto">
                Start building your AI-powered fleet management system
              </p>
              <p className="text-xs text-muted-foreground/60 mb-6 flex items-center gap-1 justify-center">
                <Bot className="h-3 w-3 text-purple-500" />
                EvoSync will help you track everything automatically
              </p>
              <Button asChild className="bg-gradient-to-r from-primary to-purple-500 hover-elevate shadow-lg shadow-primary/20" data-testid="button-add-first-vehicle">
                <Link href="/vehicles/new">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Your First Vehicle
                </Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
