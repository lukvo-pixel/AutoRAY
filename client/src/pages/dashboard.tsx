import { useState, useEffect, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { CollapsibleGlassCard } from "@/components/collapsible-glass-card";
import { Car, Wrench, Calendar, TrendingUp, Plus, ArrowRight, Zap, Bot, Sparkles, Activity, Gauge, DollarSign, BarChart3, Flame, ExternalLink, Eye, Palette, AlertTriangle, AlertCircle, CheckCircle2, Clock, Brain, TrendingDown, X, ChevronRight, AlertOctagon, Info } from "lucide-react";
import { SiTiktok, SiInstagram, SiYoutube } from "react-icons/si";
import { Link, useLocation } from "wouter";
import { SYSTEM_MAP } from "@/data/systemMap";
import type { Vehicle, MaintenanceRecord } from "@shared/schema";
import { StatusBadge } from "@/components/status-badge";
import { format, subMonths, startOfMonth } from "date-fns";
import { CarHologramViewer } from "@/components/car-hologram-viewer";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from "recharts";
import { useTranslation } from "react-i18next";
import { SeasonBar } from "@/components/season-bar";
import { SeasonalWeather } from "@/components/seasonal-weather";
import { InsightTile } from "@/components/insight-tile";
import { InsightDetailDrawer } from "@/components/insight-detail-drawer";
import { PredictiveMaintenanceCard } from "@/components/predictive-maintenance-card";
import { ShieldAlert, AlertTriangle as AlertIcon } from "lucide-react";
import AIInsights from "@/components/AIInsights";
import { AdvancedAIInsights } from "@/components/advanced-ai-insights";
import { SeasonalHeader } from "@/components/seasonal-header";
import { ForecastLoading } from "@/components/forecast-loading";
import { ProactiveMaintenanceCard } from "@/components/proactive-maintenance-card";
import { EvosyncRecommendationPanel } from "@/components/evosync-recommendation-panel";
import { NextBookingTile } from "@/components/next-booking-tile";
import { SystemHealthTooltip } from "@/components/system-health-tooltip";
import { EvoSyncPredictiveMaintenance } from "@/components/evosync-predictive-maintenance";
import { CalibrationWizard } from "@/components/calibration-wizard";
import { useNHTSASync } from "@/hooks/useNHTSASync";

// Performance Insights Component - Premium Glassmorphism Design
function PerformanceInsightsCard({ vehicleId }: { vehicleId: string }) {
  const [specs, setSpecs] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [, navigate] = useLocation();

  useEffect(() => {
    if (!vehicleId) {
      setLoading(false);
      return;
    }
    
    setLoading(true);
    const timestamp = Date.now();
    fetch(`/api/vehicle-specs/${vehicleId}?_t=${timestamp}`, { 
      credentials: 'include',
      cache: 'no-store'
    })
      .then(res => res.json())
      .then(data => {
        console.log("[Performance] Got specs:", data);
        setSpecs(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("[Performance] Fetch error:", err);
        setLoading(false);
      });
  }, [vehicleId]);

  if (loading) {
    return (
      <div className="space-y-7">
        <Skeleton className="h-6 w-48" />
        <div className="grid grid-cols-2 md:grid-cols-4 gap-7">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-24 rounded-[14px]" />)}
        </div>
      </div>
    );
  }

  const hp = specs?.horsepower;
  const torque = specs?.torque;
  const weight = specs?.curbWeight || 3500;
  const engine = specs?.engine;
  const z60 = specs?.zero60Time;
  const ratio = specs?.powerToWeightRatio || 0;

  // Rating scale based on power-to-weight ratio
  let rating = "Poor";
  let ratingColor = "text-red-400";
  let ratingGradient = "from-red-500 to-red-600";
  let ratingPercent = 15;
  
  if (ratio > 0.13) {
    rating = "Track Level";
    ratingColor = "text-amber-400";
    ratingGradient = "from-amber-400 via-orange-500 to-red-500";
    ratingPercent = 100;
  } else if (ratio >= 0.10) {
    rating = "High Performance";
    ratingColor = "text-cyan-400";
    ratingGradient = "from-cyan-400 to-blue-500";
    ratingPercent = 85;
  } else if (ratio >= 0.08) {
    rating = "Strong";
    ratingColor = "text-emerald-400";
    ratingGradient = "from-emerald-400 to-green-500";
    ratingPercent = 70;
  } else if (ratio >= 0.05) {
    rating = "Moderate";
    ratingColor = "text-yellow-400";
    ratingGradient = "from-yellow-400 to-amber-500";
    ratingPercent = 50;
  }

  const statsData = [
    { label: "Horsepower", value: hp ? `${hp}` : "—", unit: "hp", testId: "text-horsepower" },
    { label: "Torque", value: torque ? `${torque}` : "—", unit: "lb-ft", testId: "text-torque" },
    { label: "Power/Weight", value: ratio ? `${ratio.toFixed(3)}` : "—", unit: "hp/lb", testId: "text-power-to-weight" },
    { label: "0–60 mph", value: z60 ? `${z60}` : "—", unit: "sec", testId: "text-zero-to-sixty" },
  ];

  return (
    <div className="space-y-7">
      {/* Section Title */}
      <div className="flex items-center gap-2.5">
        <Gauge className="h-5 w-5 text-cyan-400" />
        <h2 className="text-base font-semibold text-white tracking-tight">Performance Insights</h2>
      </div>

      {/* 4-Card Stats Grid - Exact Glassmorphism Match */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-7">
        {statsData.map((stat) => (
          <div
            key={stat.label}
            className="transition-all duration-300 hover:border-cyan-400/35 hover:shadow-[0_0_20px_rgba(0,255,255,0.08)]"
            style={{
              background: 'rgba(15, 20, 35, 0.45)',
              backdropFilter: 'blur(12px)',
              borderRadius: '14px',
              border: '1px solid rgba(40, 255, 240, 0.15)',
              boxShadow: '0 0 12px rgba(0, 255, 255, 0.05)',
              padding: '20px'
            }}
          >
            <div className="space-y-3">
              <p className="text-[10px] font-medium text-cyan-400/60 uppercase tracking-widest">{stat.label}</p>
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl font-bold text-white" data-testid={stat.testId}>
                  {stat.value}
                </span>
                <span className="text-xs text-white/40">{stat.unit}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Performance Rating Bar - Centered, Clean, Thin */}
      <div className="flex flex-col items-center gap-3 py-2">
        <div className="w-full max-w-xs h-1.5 rounded-full bg-white/5 border border-white/10 overflow-hidden">
          <div 
            className={`h-full bg-gradient-to-r ${ratingGradient} transition-all duration-700 ease-out`}
            style={{ width: `${ratingPercent}%` }}
          />
        </div>
        <span className={`text-sm font-semibold ${ratingColor}`} data-testid="text-performance-rating">
          {rating}
        </span>
      </div>

      {/* Compact CTA Button */}
      <button
        onClick={() => navigate('/vizo-knowledge-grid?tab=performance')}
        className="w-full py-3 px-5 rounded-xl font-medium text-white text-xs transition-all duration-300 hover:scale-[1.01] active:scale-[0.99]"
        style={{
          background: 'linear-gradient(135deg, rgba(0,180,255,0.15) 0%, rgba(0,120,255,0.1) 100%)',
          border: '1px solid rgba(0,200,255,0.25)',
          boxShadow: '0 0 16px rgba(0,200,255,0.12)',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.boxShadow = '0 0 28px rgba(0,200,255,0.25)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.boxShadow = '0 0 16px rgba(0,200,255,0.12)';
        }}
        data-testid="button-learn-race-car-performance"
      >
        <span className="flex items-center justify-center gap-2">
          Learn More
          <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </button>
    </div>
  );
}

// Condition Diagnostics Card - Shows issues detected from vehicle notes
function ConditionDiagnosticsCard({ insights, isLoading }: { insights: any; isLoading: boolean }) {
  if (isLoading) {
    return (
      <div className="space-y-7">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-32 rounded-[14px]" />
      </div>
    );
  }

  const conditionIssues = insights?.conditionIssues || [];
  const severityScore = insights?.conditionSeverityScore || 0;
  const riskImpact = insights?.conditionImpactOnRisk || 0;
  const resaleImpact = insights?.conditionImpactOnResale || 0;

  if (conditionIssues.length === 0) {
    return null;
  }

  const getSeverityColor = (severity: number) => {
    if (severity >= 8) return { bg: "bg-red-500/20", text: "text-red-400", border: "border-red-500/30" };
    if (severity >= 5) return { bg: "bg-orange-500/20", text: "text-orange-400", border: "border-orange-500/30" };
    return { bg: "bg-yellow-500/20", text: "text-yellow-400", border: "border-yellow-500/30" };
  };

  const getSeverityLabel = (severity: number) => {
    if (severity >= 8) return "Critical";
    if (severity >= 5) return "Moderate";
    return "Minor";
  };

  const overallSeverityColor = severityScore >= 60 ? "from-red-500 to-red-600" :
    severityScore >= 30 ? "from-orange-400 to-orange-500" : "from-yellow-400 to-yellow-500";

  return (
    <div className="space-y-7">
      <div className="flex items-center gap-2.5">
        <AlertTriangle className="h-5 w-5 text-orange-400" />
        <h2 className="text-base font-semibold text-white tracking-tight">Condition Diagnostics</h2>
        <span className="text-xs px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-400 border border-orange-500/30 uppercase tracking-wider font-medium">
          {conditionIssues.length} Issue{conditionIssues.length !== 1 ? 's' : ''} Detected
        </span>
      </div>

      <div
        className="transition-all duration-300"
        style={{
          background: 'rgba(15, 20, 35, 0.45)',
          backdropFilter: 'blur(12px)',
          borderRadius: '14px',
          border: '1px solid rgba(251, 146, 60, 0.2)',
          boxShadow: '0 0 12px rgba(251, 146, 60, 0.05)',
          padding: '20px'
        }}
        data-testid="card-condition-diagnostics"
      >
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs text-white/60">Overall Condition Severity</span>
            <span className="text-sm font-bold text-white">{Math.round(severityScore)}%</span>
          </div>
          <div className="w-full h-2 rounded-full bg-white/5 border border-white/10 overflow-hidden">
            <div 
              className={`h-full bg-gradient-to-r ${overallSeverityColor} transition-all duration-700`}
              style={{ width: `${severityScore}%` }}
            />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] text-red-400/60 uppercase tracking-widest">Risk Impact</span>
              <span className="text-sm font-semibold text-red-400">+{riskImpact.toFixed(1)}% risk</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-[10px] text-amber-400/60 uppercase tracking-widest">Resale Impact</span>
              <span className="text-sm font-semibold text-amber-400">${Math.abs(resaleImpact).toLocaleString()}</span>
            </div>
          </div>

          <div className="border-t border-white/10 pt-4 mt-4">
            <span className="text-xs text-white/60 uppercase tracking-widest mb-3 block">Detected Issues</span>
            <div className="space-y-2">
              {conditionIssues.map((issue: { issue: string; category: string; severity: number }, idx: number) => {
                const colors = getSeverityColor(issue.severity);
                return (
                  <div 
                    key={idx} 
                    className={`flex items-center justify-between p-3 rounded-lg ${colors.bg} border ${colors.border}`}
                    data-testid={`condition-issue-${idx}`}
                  >
                    <div className="flex items-center gap-2">
                      <AlertCircle className={`h-4 w-4 ${colors.text}`} />
                      <span className="text-sm text-white">{issue.issue}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-white/40 uppercase">{issue.category}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full ${colors.bg} ${colors.text} border ${colors.border} font-medium`}>
                        {getSeverityLabel(issue.severity)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function NHTSAIntelligenceCard({ vehicleId }: { vehicleId: string }) {
  const { data: nhtsaData, isLoading } = useQuery<any>({
    queryKey: ["/api/nhtsa/vehicle", vehicleId],
    queryFn: async () => {
      const res = await fetch(`/api/nhtsa/vehicle/${vehicleId}`, { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch NHTSA data');
      return res.json();
    },
    enabled: !!vehicleId,
    staleTime: 0,
  });

  if (isLoading) {
    return (
      <div className="space-y-7">
        <Skeleton className="h-6 w-64" />
        <Skeleton className="h-64 rounded-[14px]" />
      </div>
    );
  }

  const intelligence = nhtsaData?.intelligence;
  const vinAvailable = intelligence?.available === true;
  
  if (!intelligence || !vinAvailable) {
    return (
      <div className="space-y-7">
        <div className="flex items-center gap-2.5">
          <Brain className="h-5 w-5 text-cyan-400/50" />
          <h2 className="text-base font-semibold text-white/60 tracking-tight">NHTSA Intelligence Analysis</h2>
          <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 font-medium">
            VIN Required
          </span>
        </div>
        <div
          style={{
            background: 'rgba(15, 20, 35, 0.45)',
            backdropFilter: 'blur(12px)',
            borderRadius: '14px',
            border: '1px solid rgba(251, 191, 36, 0.2)',
            boxShadow: '0 0 12px rgba(251, 191, 36, 0.05)',
            padding: '20px'
          }}
          data-testid="card-nhtsa-intelligence-vin-required"
        >
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-full bg-amber-500/10 border border-amber-500/20">
              <AlertTriangle className="h-6 w-6 text-amber-400" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-white">VIN Required for Safety Intelligence</h3>
              <p className="text-xs text-white/60 mt-1">
                {intelligence?.message || 'Enter a valid 17-character VIN to enable NHTSA Safety Intelligence and access real recall data, complaint analysis, investigation tracking, and predictive risk scoring.'}
              </p>
            </div>
          </div>
          <div className="mt-4 p-3 rounded-lg bg-white/5 border border-white/10">
            <div className="flex items-center gap-2 text-xs text-white/50">
              <Info className="h-4 w-4" />
              <span>Add your VIN in vehicle settings to unlock comprehensive safety analysis</span>
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  if (!intelligence) return null;

  const { 
    severityScore,
    complaintTrends,
    investigationRisk,
    tsbImpact,
    systemRiskBreakdown,
    predictedFailures,
    recommendedActions,
    crashTestInsights,
  } = intelligence;

  const getRiskColor = (score: number) => {
    if (score >= 80) return { bg: 'bg-emerald-500/20', text: 'text-emerald-400', border: 'border-emerald-500/30', glow: 'shadow-emerald-500/20' };
    if (score >= 60) return { bg: 'bg-yellow-500/20', text: 'text-yellow-400', border: 'border-yellow-500/30', glow: 'shadow-yellow-500/20' };
    if (score >= 40) return { bg: 'bg-orange-500/20', text: 'text-orange-400', border: 'border-orange-500/30', glow: 'shadow-orange-500/20' };
    return { bg: 'bg-red-500/20', text: 'text-red-400', border: 'border-red-500/30', glow: 'shadow-red-500/20' };
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return { bg: 'bg-red-500/20', text: 'text-red-400', border: 'border-red-500/30' };
      case 'high': return { bg: 'bg-orange-500/20', text: 'text-orange-400', border: 'border-orange-500/30' };
      case 'medium': return { bg: 'bg-yellow-500/20', text: 'text-yellow-400', border: 'border-yellow-500/30' };
      default: return { bg: 'bg-emerald-500/20', text: 'text-emerald-400', border: 'border-emerald-500/30' };
    }
  };

  const riskColors = getRiskColor(severityScore);

  return (
    <div className="space-y-7">
      <div className="flex items-center gap-2.5">
        <Brain className="h-5 w-5 text-cyan-400" />
        <h2 className="text-base font-semibold text-white tracking-tight">NHTSA Intelligence Analysis</h2>
        <span className={`text-xs px-2 py-0.5 rounded-full ${riskColors.bg} ${riskColors.text} border ${riskColors.border} font-medium`}>
          {severityScore}/100 Safety Score
        </span>
      </div>

      <div
        className="transition-all duration-500"
        style={{
          background: 'rgba(15, 20, 35, 0.45)',
          backdropFilter: 'blur(12px)',
          borderRadius: '14px',
          border: '1px solid rgba(40, 255, 240, 0.15)',
          boxShadow: '0 0 12px rgba(0, 255, 255, 0.05)',
          padding: '20px'
        }}
        data-testid="card-nhtsa-intelligence"
      >
        <div className="space-y-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-3 rounded-lg bg-white/5 border border-white/10">
              <div className="text-[10px] text-white/40 uppercase mb-1">Complaints</div>
              <div className="text-xl font-bold text-white">{complaintTrends?.totalComplaints || 0}</div>
              {complaintTrends?.crashesReported > 0 && (
                <div className="text-[10px] text-red-400 mt-1">{complaintTrends.crashesReported} crashes</div>
              )}
            </div>
            <div className="p-3 rounded-lg bg-white/5 border border-white/10">
              <div className="text-[10px] text-white/40 uppercase mb-1">Investigations</div>
              <div className="text-xl font-bold text-white">{investigationRisk?.activeInvestigations || 0}</div>
              <div className="text-[10px] text-white/40 mt-1">{investigationRisk?.closedInvestigations || 0} closed</div>
            </div>
            <div className="p-3 rounded-lg bg-white/5 border border-white/10">
              <div className="text-[10px] text-white/40 uppercase mb-1">TSBs</div>
              <div className="text-xl font-bold text-white">{tsbImpact?.totalBulletins || 0}</div>
              <div className="text-[10px] text-cyan-400/60 mt-1">Service bulletins</div>
            </div>
            <div className="p-3 rounded-lg bg-white/5 border border-white/10">
              <div className="text-[10px] text-white/40 uppercase mb-1">Crash Test</div>
              <div className="text-xl font-bold text-amber-400">
                {crashTestInsights?.overallRating !== 'Not Rated' ? `${crashTestInsights?.overallRating}★` : '—'}
              </div>
              {crashTestInsights?.rolloverRisk > 0 && (
                <div className="text-[10px] text-white/40 mt-1">{crashTestInsights.rolloverRisk}% rollover</div>
              )}
            </div>
          </div>

          {systemRiskBreakdown && systemRiskBreakdown.length > 0 && (
            <div className="border-t border-white/10 pt-4">
              <div className="text-[10px] text-cyan-400/60 uppercase tracking-widest mb-3">System Risk Analysis</div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {systemRiskBreakdown.slice(0, 6).map((system: any, idx: number) => {
                  const colors = getPriorityColor(system.priority);
                  return (
                    <div 
                      key={idx}
                      className={`p-2 rounded-lg ${colors.bg} border ${colors.border}`}
                      data-testid={`system-risk-${idx}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-white font-medium truncate">{system.system}</span>
                        <span className={`text-[10px] ${colors.text} font-bold`}>{system.riskScore}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-[10px] text-white/40">
                        <span>{system.complaintCount}c</span>
                        <span>{system.recallCount}r</span>
                        <span>{system.tsbCount}t</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {predictedFailures && predictedFailures.length > 0 && (
            <div className="border-t border-white/10 pt-4">
              <div className="text-[10px] text-cyan-400/60 uppercase tracking-widest mb-3">Predicted Failure Risks</div>
              <div className="space-y-2">
                {predictedFailures.slice(0, 3).map((pred: any, idx: number) => (
                  <div 
                    key={idx}
                    className="flex items-center justify-between p-2 rounded-lg bg-white/5 border border-white/10"
                    data-testid={`prediction-${idx}`}
                  >
                    <div className="flex items-center gap-2">
                      <TrendingDown className="h-4 w-4 text-orange-400" />
                      <div>
                        <span className="text-sm text-white">{pred.system}</span>
                        <span className="text-[10px] text-white/40 ml-2">within {pred.timeframe}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-16 h-1.5 rounded-full bg-white/10">
                        <div 
                          className="h-full rounded-full bg-orange-500" 
                          style={{ width: `${pred.probability * 100}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-orange-400 font-bold">{Math.round(pred.probability * 100)}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {recommendedActions && recommendedActions.length > 0 && (
            <div className="border-t border-white/10 pt-4">
              <div className="text-[10px] text-cyan-400/60 uppercase tracking-widest mb-3">AI-Recommended Actions</div>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {recommendedActions.slice(0, 4).map((action: any, idx: number) => {
                  const priorityColors: Record<string, { bg: string; text: string }> = {
                    immediate: { bg: 'bg-red-500/20', text: 'text-red-400' },
                    urgent: { bg: 'bg-orange-500/20', text: 'text-orange-400' },
                    soon: { bg: 'bg-yellow-500/20', text: 'text-yellow-400' },
                    routine: { bg: 'bg-emerald-500/20', text: 'text-emerald-400' },
                  };
                  const pColors = priorityColors[action.priority] || priorityColors.routine;
                  return (
                    <div 
                      key={idx}
                      className={`p-3 rounded-lg ${pColors.bg} border border-white/10`}
                      data-testid={`action-${idx}`}
                    >
                      <div className="flex items-start gap-2">
                        <Zap className={`h-4 w-4 ${pColors.text} flex-shrink-0 mt-0.5`} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-white font-medium">{action.action.slice(0, 80)}</span>
                            <span className={`text-[10px] px-1.5 py-0.5 rounded ${pColors.bg} ${pColors.text} uppercase font-bold`}>
                              {action.priority}
                            </span>
                          </div>
                          <p className="text-[10px] text-white/60 mt-1">{action.reason}</p>
                          {action.estimatedCost > 0 && (
                            <span className="text-[10px] text-white/40 mt-1">Est. ${action.estimatedCost}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {intelligence.generatedAt && (
            <div className="flex items-center justify-between pt-2 border-t border-white/10">
              <span className="text-[10px] text-white/40">Analysis generated: {new Date(intelligence.generatedAt).toLocaleDateString()}</span>
              <span className="text-[10px] text-cyan-400/60">EvoSync Intelligence Engine</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// NHTSA Safety & Recalls Card - Shows official recall and safety rating data with Tesla-style animations
function NHTSASafetyCard({ vehicleId, showNewRecallAnimation = false }: { vehicleId: string; showNewRecallAnimation?: boolean }) {
  const [previousRecallCount, setPreviousRecallCount] = useState<number | null>(null);
  const [animateRecalls, setAnimateRecalls] = useState(false);
  
  const { data: nhtsaData, isLoading } = useQuery<any>({
    queryKey: ["/api/nhtsa/vehicle", vehicleId],
    queryFn: async () => {
      const res = await fetch(`/api/nhtsa/vehicle/${vehicleId}`, { credentials: 'include' });
      if (!res.ok) throw new Error('Failed to fetch NHTSA data');
      return res.json();
    },
    enabled: !!vehicleId,
    staleTime: 0,
    refetchOnWindowFocus: true,
  });

  const intelligence = nhtsaData?.intelligence;
  const vinAvailable = intelligence?.available === true;
  const recalls = nhtsaData?.recalls || [];
  const recallCount = recalls.length;

  useEffect(() => {
    if (previousRecallCount !== null && recallCount > previousRecallCount) {
      setAnimateRecalls(true);
      setTimeout(() => setAnimateRecalls(false), 3000);
    }
    setPreviousRecallCount(recallCount);
  }, [recallCount, previousRecallCount]);

  useEffect(() => {
    if (showNewRecallAnimation) {
      setAnimateRecalls(true);
      setTimeout(() => setAnimateRecalls(false), 3000);
    }
  }, [showNewRecallAnimation]);

  if (isLoading) {
    return (
      <div className="space-y-7">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-40 rounded-[14px]" />
      </div>
    );
  }

  if (!nhtsaData || !vinAvailable) {
    return (
      <div className="space-y-7">
        <div className="flex items-center gap-2.5">
          <ShieldAlert className="h-5 w-5 text-cyan-400/50" />
          <h2 className="text-base font-semibold text-white/60 tracking-tight">Safety & Recall Alerts</h2>
          <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 font-medium">
            VIN Required
          </span>
        </div>
        <div
          style={{
            background: 'rgba(15, 20, 35, 0.45)',
            backdropFilter: 'blur(12px)',
            borderRadius: '14px',
            border: '1px solid rgba(251, 191, 36, 0.2)',
            boxShadow: '0 0 12px rgba(251, 191, 36, 0.05)',
            padding: '20px'
          }}
          data-testid="card-nhtsa-safety-vin-required"
        >
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-full bg-amber-500/10 border border-amber-500/20">
              <ShieldAlert className="h-6 w-6 text-amber-400" />
            </div>
            <div>
              <h3 className="text-sm font-medium text-white">Enter VIN for Recall Data</h3>
              <p className="text-xs text-white/60 mt-1">
                Add a valid 17-character VIN to check for active recalls and safety ratings specific to your vehicle.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const recallSeverity = nhtsaData.recallSeverity || { severity: 'none', impactScore: 0 };
  const safetyRatings = nhtsaData.safetyRatings;
  const safetyScore = nhtsaData.safetyScore || 50;

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return { bg: 'bg-red-500/20', text: 'text-red-400', border: 'border-red-500/30' };
      case 'high': return { bg: 'bg-orange-500/20', text: 'text-orange-400', border: 'border-orange-500/30' };
      case 'medium': return { bg: 'bg-yellow-500/20', text: 'text-yellow-400', border: 'border-yellow-500/30' };
      case 'low': return { bg: 'bg-blue-500/20', text: 'text-blue-400', border: 'border-blue-500/30' };
      default: return { bg: 'bg-emerald-500/20', text: 'text-emerald-400', border: 'border-emerald-500/30' };
    }
  };

  const severityColors = getSeverityColor(recallSeverity.severity);

  const getSafetyStars = (rating: string) => {
    const num = parseInt(rating);
    if (isNaN(num)) return '—';
    return '★'.repeat(num) + '☆'.repeat(5 - num);
  };

  return (
    <div className="space-y-7">
      <div className="flex items-center gap-2.5">
        <ShieldAlert className={`h-5 w-5 ${animateRecalls ? 'text-red-400 animate-pulse' : 'text-cyan-400'} transition-colors duration-500`} />
        <h2 className="text-base font-semibold text-white tracking-tight">Safety & Recall Alerts</h2>
        {recallCount > 0 && (
          <span 
            className={`text-xs px-2 py-0.5 rounded-full ${severityColors.bg} ${severityColors.text} border ${severityColors.border} uppercase tracking-wider font-medium transition-all duration-700 ${
              animateRecalls ? 'scale-110 shadow-[0_0_15px_rgba(239,68,68,0.5)]' : 'scale-100'
            }`}
          >
            {recallCount} Recall{recallCount !== 1 ? 's' : ''}
          </span>
        )}
        {animateRecalls && (
          <span className="text-xs text-red-400 animate-pulse font-medium">New!</span>
        )}
      </div>

      <div
        className={`transition-all duration-700 ${
          animateRecalls ? 'scale-[1.02] shadow-[0_0_25px_rgba(239,68,68,0.3)]' : 'scale-100'
        }`}
        style={{
          background: 'rgba(15, 20, 35, 0.45)',
          backdropFilter: 'blur(12px)',
          borderRadius: '14px',
          border: recallCount > 0 ? '1px solid rgba(239, 68, 68, 0.2)' : '1px solid rgba(40, 255, 240, 0.15)',
          boxShadow: recallCount > 0 ? '0 0 12px rgba(239, 68, 68, 0.05)' : '0 0 12px rgba(0, 255, 255, 0.05)',
          padding: '20px'
        }}
        data-testid="card-nhtsa-safety"
      >
        <div className="space-y-5">
          {/* Safety Ratings Section */}
          {safetyRatings && (
            <div className="space-y-3">
              <span className="text-[10px] text-cyan-400/60 uppercase tracking-widest">NHTSA Safety Ratings</span>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] text-white/40 uppercase">Overall</span>
                  <span className="text-lg font-bold text-amber-400" data-testid="text-safety-overall">
                    {getSafetyStars(safetyRatings.overallRating)}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] text-white/40 uppercase">Front Crash</span>
                  <span className="text-lg font-bold text-amber-400" data-testid="text-safety-front">
                    {getSafetyStars(safetyRatings.frontCrashRating)}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] text-white/40 uppercase">Side Crash</span>
                  <span className="text-lg font-bold text-amber-400" data-testid="text-safety-side">
                    {getSafetyStars(safetyRatings.sideCrashRating)}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] text-white/40 uppercase">Rollover</span>
                  <span className="text-lg font-bold text-amber-400" data-testid="text-safety-rollover">
                    {getSafetyStars(safetyRatings.rolloverRating)}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-white/60">Safety Score</span>
                <span className="text-sm font-bold text-white">{safetyScore}/100</span>
              </div>
              <div className="w-full h-2 rounded-full bg-white/5 border border-white/10 overflow-hidden">
                <div 
                  className={`h-full transition-all duration-700 ${safetyScore >= 80 ? 'bg-emerald-500' : safetyScore >= 60 ? 'bg-yellow-500' : 'bg-orange-500'}`}
                  style={{ width: `${safetyScore}%` }}
                />
              </div>
            </div>
          )}

          {/* Recalls Section */}
          {recallCount > 0 ? (
            <div className="border-t border-white/10 pt-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs text-white/60 uppercase tracking-widest">Active Recalls</span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${severityColors.bg} ${severityColors.text} border ${severityColors.border} font-medium`}>
                  {recallSeverity.severity.toUpperCase()}
                </span>
              </div>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {recalls.slice(0, 3).map((recall: any, idx: number) => (
                  <div 
                    key={idx} 
                    className={`p-3 rounded-lg ${severityColors.bg} border ${severityColors.border}`}
                    data-testid={`recall-item-${idx}`}
                  >
                    <div className="flex items-start gap-2">
                      <AlertTriangle className={`h-4 w-4 ${severityColors.text} flex-shrink-0 mt-0.5`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-white font-medium truncate">{recall.component}</p>
                        <p className="text-xs text-white/60 line-clamp-2 mt-1">{recall.summary}</p>
                        {recall.remedy && (
                          <p className="text-xs text-emerald-400/80 mt-1">Remedy: {recall.remedy.slice(0, 100)}...</p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
                {recalls.length > 3 && (
                  <p className="text-xs text-white/40 text-center pt-2">+ {recalls.length - 3} more recalls</p>
                )}
              </div>
            </div>
          ) : (
            <div className="border-t border-white/10 pt-4">
              <div className="flex items-center gap-2 text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                <span className="text-sm font-medium">No Active Recalls</span>
              </div>
              <p className="text-xs text-white/60 mt-1">Your vehicle has no outstanding safety recalls.</p>
            </div>
          )}

          {/* Last Updated */}
          {nhtsaData.lastUpdated && (
            <div className="flex items-center justify-between pt-2 border-t border-white/10">
              <span className="text-[10px] text-white/40">Last checked: {new Date(nhtsaData.lastUpdated).toLocaleDateString()}</span>
              <span className="text-[10px] text-cyan-400/60">Data from NHTSA</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

type BackgroundTheme = "default" | "neon" | "cyberpunk" | "matrix" | "sunset";

export default function Dashboard() {
  const { t } = useTranslation();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [backgroundTheme, setBackgroundTheme] = useState<BackgroundTheme>(() => {
    return (localStorage.getItem("dashboard-background") as BackgroundTheme) || "default";
  });
  const [activeVehicleId, setActiveVehicleId] = useState<string | null>(() => {
    return localStorage.getItem("dashboard-activeVehicleId");
  });
  const [hologramModelPath, setHologramModelPath] = useState<string | null>(null);
  const [selectedInsight, setSelectedInsight] = useState<any>(null);
  const [showProactiveCard, setShowProactiveCard] = useState(true);
  const [previousHealth, setPreviousHealth] = useState<Record<string, number> | null>(null);
  const [highlightedSystems, setHighlightedSystems] = useState<Set<string>>(new Set());
  const [aiHealthAlert, setAiHealthAlert] = useState<{ system: string; score: number } | null>(null);
  const [dismissedAlerts, setDismissedAlerts] = useState<Set<string>>(new Set());
  const [showCalibrationWizard, setShowCalibrationWizard] = useState(false);
  const notificationShownRef = useRef<Set<string>>(new Set());
  const [lastMessageTime, setLastMessageTime] = useState<number>(Date.now());
  const [lastServiceTime, setLastServiceTime] = useState<number>(Date.now());

  const { newRecallsDetected, isConnected: nhtsaSyncConnected } = useNHTSASync({
    onNewRecalls: (results) => {
      const totalNewRecalls = results.reduce((sum, r) => sum + r.recallCount, 0);
      if (totalNewRecalls > 0) {
        toast({
          title: "New Safety Recall Detected",
          description: `${totalNewRecalls} new recall${totalNewRecalls > 1 ? 's' : ''} found for your vehicle${results.length > 1 ? 's' : ''}. Check the Safety & Recall section below.`,
          variant: "destructive",
        });
      }
    },
  });

  const { data: vehicles, isLoading: vehiclesLoading } = useQuery<Vehicle[]>({
    queryKey: ["/api/vehicles"],
  });

  const { data: recentMaintenance, isLoading: maintenanceLoading } = useQuery<MaintenanceRecord[]>({
    queryKey: ["/api/maintenance/recent"],
  });

  // Fetch ALL maintenance records to check if vehicle has any maintenance history
  const { data: allMaintenance = [] } = useQuery<MaintenanceRecord[]>({
    queryKey: ["/api/maintenance"],
  });

  // Fetch mechanic conversations to detect new messages
  const { data: mechanicConversations = [] } = useQuery<any[]>({
    queryKey: ["/messages/mechanics"],
    refetchInterval: 5000,
  });

  // Fetch service requests to detect new services
  const { data: serviceRequests = [] } = useQuery<any[]>({
    queryKey: ["/api/service-requests"],
    refetchInterval: 5000,
  });

  const { data: upcomingMaintenance, isLoading: upcomingLoading } = useQuery<any[]>({
    queryKey: ["/api/maintenance/upcoming"],
  });

  // Fetch calendar events (pending and confirmed appointments)
  // NO CACHING: Canceled appointments must disappear immediately
  const { data: calendarEvents, isLoading: calendarLoading } = useQuery<any[]>({
    queryKey: ["/api/user/bookings/calendar"],
    staleTime: 0,
    gcTime: 0,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });

  // Get active vehicle or use first vehicle as default
  const activeVehicle = activeVehicleId 
    ? vehicles?.find(v => v.id === activeVehicleId) || vehicles?.[0]
    : vehicles?.[0];

  // Calculate if vehicle is missing service history
  const vehicleMaintenanceRecords = allMaintenance.filter(
    (m: MaintenanceRecord) => m.vehicleId === activeVehicle?.id
  );
  const currentYear = new Date().getFullYear();
  const vehicleAge = activeVehicle?.year ? currentYear - activeVehicle.year : 0;
  // Check if user explicitly selected "no service history"
  const missingServiceHistory = activeVehicle && (
    activeVehicle.lastServiceMileage == null && activeVehicle.lastServiceDate == null
  );
  // Show maintenance risk warning if user HAS service history but it's outdated/high risk
  const isMaintenanceMissingRisk = 
    activeVehicle && !missingServiceHistory && (
      (activeVehicle.currentMileage || 0) > 50000 || 
      vehicleAge >= 5 || 
      vehicleMaintenanceRecords.length === 0
    );

  // Persist activeVehicleId when it changes
  useEffect(() => {
    if (activeVehicle?.id) {
      setActiveVehicleId(activeVehicle.id);
      localStorage.setItem("dashboard-activeVehicleId", activeVehicle.id);
    }
  }, [activeVehicle?.id]);

  // Get vehicle-specific maintenance intervals based on make/model/year
  const getVehicleSpecificIntervals = (vehicle: Vehicle): Record<string, number> => {
    const key = `${vehicle.year}-${vehicle.make}-${vehicle.model}`.toLowerCase();
    
    // OEM-accurate intervals for specific vehicles
    const vehicleIntervals: Record<string, Record<string, number>> = {
      "2012-infiniti-g37": {
        "oil_change": 5000,
        "spark_plugs": 30000,
        "transmission_fluid": 60000,
        "differential_fluid": 60000,
        "brake_fluid": 30000,
        "coolant_flush": 40000,
        "serpentine_belt": 150000,
        "engine_air_filter": 15000,
        "cabin_air_filter": 15000,
        "tire_rotation": 7500,
      }
    };
    
    // Return vehicle-specific intervals if available, otherwise generic fallback
    return vehicleIntervals[key] || {
      "oil_change": 5000,
      "tire_rotation": 7500,
      "cabin_air_filter": 15000,
      "engine_air_filter": 15000,
      "transmission_fluid": 60000,
      "coolant_flush": 50000,
      "spark_plugs": 30000,
      "brake_fluid": 30000,
      "differential_fluid": 60000,
      "serpentine_belt": 100000,
    };
  };

  // Calculate mileage-based alerts with correct OEM intervals
  const calculateMileageAlerts = (vehicle: Vehicle) => {
    const currentMileage = vehicle.currentMileage || 0;
    const intervals = getVehicleSpecificIntervals(vehicle);
    const alerts: Record<string, any[]> = { "Overdue": [], "Due Soon": [], "Routine": [] };
    
    for (const [service, dueMileage] of Object.entries(intervals)) {
      const remaining = dueMileage - currentMileage;
      
      let status = "Routine";
      if (remaining <= 0) status = "Overdue";
      else if (remaining <= 5000) status = "Due Soon";
      
      const serviceLabel = service
        .replace(/_/g, " ")
        .split(" ")
        .map(word => word.charAt(0).toUpperCase() + word.slice(1))
        .join(" ");
      
      alerts[status].push({
        service: serviceLabel,
        remaining,
        dueMileage,
        percentageComplete: Math.min(100, Math.max(0, ((currentMileage / dueMileage) * 100)))
      });
    }
    
    // Sort each category by remaining miles (ascending)
    Object.keys(alerts).forEach(status => {
      alerts[status].sort((a, b) => a.remaining - b.remaining);
    });
    
    return alerts;
  };

  // Fetch AI predictions and analytics (with dynamic vehicleId for correct caching)
  const { data: aiPredictions, isLoading: predictionsLoading } = useQuery<any>({
    queryKey: ["/api/ai/predictions-cache", activeVehicle?.id],
    enabled: !!activeVehicle?.id,
  });

  const { data: aiAnalytics, isLoading: analyticsLoading } = useQuery<any>({
    queryKey: ["/api/ai/analytics-cache", activeVehicle?.id],
    enabled: !!activeVehicle?.id,
  });

  // Fetch comprehensive predictive maintenance data
  const { data: comprehensivePredictions, isLoading: comprehensivePredictionsLoading } = useQuery<any[]>({
    queryKey: ["/api/predictions", activeVehicle?.id],
    enabled: !!activeVehicle?.id,
  });

  // Fetch health scores with normal caching - invalidated on maintenance create
  const { data: systemHealth, isLoading: systemHealthLoading } = useQuery<any[]>({
    queryKey: ["/api/system-health", activeVehicle?.id],
    enabled: !!activeVehicle?.id,
    staleTime: 5000, // Cache for 5 seconds to prevent excessive refetches
  });

  // Detect health score changes and show notification
  useEffect(() => {
    if (!systemHealth || !Array.isArray(systemHealth) || systemHealth.length === 0) return;

    // Create current health snapshot
    const currentHealth: Record<string, number> = {};
    systemHealth.forEach((system: any) => {
      currentHealth[system.systemName] = system.healthScore || 0;
    });

    if (!previousHealth) {
      // First load - just save the health snapshot
      setPreviousHealth(currentHealth);
      return;
    }

    // Find changes and build notification message
    const changes: Array<{ system: string; oldScore: number; newScore: number; change: number }> = [];

    Object.keys(currentHealth).forEach((systemName) => {
      const newScore = currentHealth[systemName];
      const oldScore = previousHealth[systemName] || 0;
      const change = newScore - oldScore;

      // Only notify if change is > 1 point (to avoid noise)
      if (Math.abs(change) > 1) {
        changes.push({ system: systemName, oldScore: Math.round(oldScore), newScore: Math.round(newScore), change });
      }
    });

    // Show notifications for significant changes
    if (changes.length > 0) {
      const notifKey = `${activeVehicle?.id}-${Date.now()}`;
      
      // Prevent duplicate notifications
      if (!notificationShownRef.current.has(notifKey)) {
        notificationShownRef.current.add(notifKey);

        // Group improvements and declines
        const improvements = changes.filter(c => c.change > 0);
        const declines = changes.filter(c => c.change < 0);

        // Highlight updated systems with animation
        const changedSystems = new Set(changes.map(c => c.system));
        setHighlightedSystems(changedSystems);
        
        // Remove highlight after 3 seconds
        setTimeout(() => {
          setHighlightedSystems(new Set());
        }, 3000);

        if (improvements.length > 0) {
          const improveMsg = improvements
            .map(c => `${c.system} increased from ${c.oldScore}% → ${c.newScore}%`)
            .join(", ");

          toast({
            title: "System Health Improved!",
            description: improveMsg,
            duration: 4000,
          });
        }

        if (declines.length > 0) {
          const declMsg = declines
            .map(c => `${c.system} decreased from ${c.oldScore}% → ${c.newScore}%`)
            .join(", ");

          toast({
            title: "System Health Changed",
            description: declMsg,
            variant: "default",
            duration: 4000,
          });
          
          // Trigger AI alert for components dropping below 50%
          const criticalDeclines = declines.filter(c => c.newScore < 50);
          if (criticalDeclines.length > 0) {
            const mostCritical = criticalDeclines.sort((a, b) => a.newScore - b.newScore)[0];
            setAiHealthAlert({ system: mostCritical.system, score: mostCritical.newScore });
          }
        }

        // Clean up ref after notification window
        setTimeout(() => {
          notificationShownRef.current.delete(notifKey);
        }, 5000);
      }
    }
    
    // Check for systems below 50% that need AI attention
    Object.entries(currentHealth).forEach(([system, score]) => {
      if (score < 50 && !aiHealthAlert && !dismissedAlerts.has(system)) {
        // Only trigger if we don't already have an alert and it wasn't recently dismissed
        setAiHealthAlert({ system, score });
      }
    });

    // Update previous health for next comparison
    setPreviousHealth(currentHealth);
  }, [systemHealth, activeVehicle?.id, toast, previousHealth, aiHealthAlert, dismissedAlerts]);

  // Notify on new messages
  useEffect(() => {
    if (!mechanicConversations || mechanicConversations.length === 0) return;

    const hasNewMessages = mechanicConversations.some((conv: any) => 
      new Date(conv.lastMessageAt).getTime() > lastMessageTime
    );

    if (hasNewMessages) {
      const newMsgs = mechanicConversations.filter((conv: any) =>
        new Date(conv.lastMessageAt).getTime() > lastMessageTime
      );

      newMsgs.forEach((conv: any) => {
        toast({
          title: "New Message",
          description: `Message from ${conv.mechanic?.businessName || "Mechanic"}`,
          duration: 4000,
        });
      });

      setLastMessageTime(Date.now());
    }
  }, [mechanicConversations, lastMessageTime, toast]);

  // Clear dismissed alerts when vehicle changes (new vehicle added or switched)
  useEffect(() => {
    setDismissedAlerts(new Set());
  }, [activeVehicle?.id]);

  // Notify on new service requests
  useEffect(() => {
    if (!serviceRequests || serviceRequests.length === 0) return;

    const hasNewServices = serviceRequests.some((req: any) =>
      new Date(req.createdAt).getTime() > lastServiceTime
    );

    if (hasNewServices) {
      const newServices = serviceRequests.filter((req: any) =>
        new Date(req.createdAt).getTime() > lastServiceTime
      );

      newServices.forEach((req: any) => {
        toast({
          title: "New Service Request",
          description: req.serviceName || "A new service has been requested",
          duration: 4000,
        });
      });

      setLastServiceTime(Date.now());
    }
  }, [serviceRequests, lastServiceTime, toast]);

  const { data: forecasts, isLoading: forecastsLoading } = useQuery<any[]>({
    queryKey: ["/api/forecasts", activeVehicle?.id],
    enabled: !!activeVehicle?.id,
  });

  const { data: vehicleAnalytics, isLoading: vehicleAnalyticsLoading } = useQuery<any>({
    queryKey: ["/api/analytics", activeVehicle?.id],
    enabled: !!activeVehicle?.id,
  });

  // Fetch mileage-based recommendations
  const { data: mileageRecommendations, isLoading: mileageRecommendationsLoading } = useQuery<any>({
    queryKey: ["/api/maintenance/recommendations", activeVehicle?.id],
    enabled: !!activeVehicle?.id,
  });

  // LEVEL 8.5: Fetch proactive insights (upcoming/overdue maintenance) - dynamic per vehicle
  const { data: proactiveInsights, isLoading: proactiveLoading } = useQuery<any>({
    queryKey: ["/api/ai/proactive-insights", activeVehicle?.id],
    enabled: !!activeVehicle?.id,
  });

  // Fetch vehicle condition insights (notes-based diagnostics)
  const { data: vehicleInsights, isLoading: vehicleInsightsLoading } = useQuery<any>({
    queryKey: [`/api/vehicles/${activeVehicle?.id}/insights`],
    enabled: !!activeVehicle?.id,
  });

  // Auto-trigger deep analysis when analytics are missing
  const analyticsTriggeredRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (!activeVehicle?.id) return;
    
    // Check if analytics are missing
    const hasSystemHealth = systemHealth && Array.isArray(systemHealth) && systemHealth.length > 0;
    const hasSmartAnalytics = vehicleAnalytics && Object.keys(vehicleAnalytics).length > 0;
    const hasForecasts = forecasts && forecasts.length > 0;
    
    const analyticsExist = hasSystemHealth && hasSmartAnalytics && hasForecasts;
    
    // If analytics missing and not already triggered for this vehicle
    if (!analyticsExist && !analyticsTriggeredRef.current.has(activeVehicle.id)) {
      analyticsTriggeredRef.current.add(activeVehicle.id);
      
      // Fire-and-forget API call
      apiRequest(`/api/deep-analysis/${activeVehicle.id}`, "POST").catch(() => {
        // Silently ignore failures - predictions will retry on next request
      });
    }
  }, [activeVehicle?.id, systemHealth, vehicleAnalytics, forecasts]);

  // Auto-request hologram model for active vehicle
  const hologramRequestedRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (!activeVehicle) {
      setHologramModelPath(null);
      return;
    }
    
    const vehicleQuery = `${activeVehicle.year || ""} ${activeVehicle.make || ""} ${activeVehicle.model || ""}`.trim();
    const vehicleKey = `${activeVehicle.id}-${vehicleQuery}`;
    
    // Only request once per vehicle
    if (hologramRequestedRef.current.has(vehicleKey)) return;
    hologramRequestedRef.current.add(vehicleKey);
    
    // Request the hologram model
    fetch("/api/hologram/request-model", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify({ query: vehicleQuery }),
    })
      .then(res => res.json())
      .then(data => {
        if (data?.status === "ready" && data?.slug) {
          const modelPath = `/models/${data.slug}.glb`;
          setHologramModelPath(modelPath);
        } else if (!data?.slug) {
          // Fallback: generate placeholder if no model available
          setHologramModelPath(`/models/default-${activeVehicle.vehicleType || 'sedan'}.glb`);
        }
      })
      .catch(() => {
        // Silently fail - hologram is optional
      });
  }, [activeVehicle]);

  // Get next service due from upcoming maintenance (filter to active vehicle)
  const nextServiceDueForActiveVehicle = upcomingMaintenance?.find(m => m.vehicleId === activeVehicle?.id);
  const nextServiceText = nextServiceDueForActiveVehicle 
    ? nextServiceDueForActiveVehicle.partName
    : "--";
  const nextServiceDescription = nextServiceDueForActiveVehicle
    ? `${nextServiceDueForActiveVehicle.vehicleName} - ${nextServiceDueForActiveVehicle.dueStatus === 'overdue' ? 'Overdue!' : nextServiceDueForActiveVehicle.dueStatus === 'due_soon' ? 'Due Soon' : 'Upcoming'}`
    : t('dashboard.noUpcomingServices');

  const stats = {
    totalVehicles: vehicles?.length || 0,
    servicesThisMonth: 0,
    nextServiceDue: null,
    totalMileage: activeVehicle?.currentMileage || 0,
  };

  // GUARD 1: If loading, show loading state
  if (vehiclesLoading) {
    return (
      <div className={`min-h-screen space-y-6 p-4 md:p-6 lg:p-8 ${`relative overflow-hidden bg-gradient-to-br from-[#0A0F18] via-[#111826] to-[#0F0F19]`} transition-colors duration-1000 flex items-center justify-center`}>
        <div className="space-y-4">
          <Skeleton className="h-32 w-80" />
          <Skeleton className="h-32 w-80" />
          <Skeleton className="h-32 w-80" />
        </div>
      </div>
    );
  }

  // GUARD 2: If no vehicles exist, show add vehicle prompt
  if (!vehicles || vehicles.length === 0) {
    return (
      <div className={`min-h-screen space-y-6 p-4 md:p-6 lg:p-8 ${`relative overflow-hidden bg-gradient-to-br from-[#0A0F18] via-[#111826] to-[#0F0F19]`} transition-colors duration-1000 flex items-center justify-center`}>
        <Card className="border-purple-500/20 bg-gradient-to-br from-purple-500/5 via-primary/5 to-transparent backdrop-blur-sm max-w-lg">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="relative">
                <Car className="h-16 w-16 text-primary" />
                <div className="absolute -bottom-2 -right-2 h-5 w-5 bg-purple-500 rounded-full" />
              </div>
            </div>
            <CardTitle className="text-2xl bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
              {t('dashboard.noVehiclesYet')}
            </CardTitle>
            <CardDescription className="mt-2">
              {t('dashboard.startBuildingFleet')}
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-sm text-muted-foreground">
              Add your first vehicle to start tracking maintenance and get AI-powered insights with EvoSync.
            </p>
            <Button asChild size="lg" className="w-full bg-gradient-to-r from-primary to-purple-500 hover-elevate shadow-lg shadow-primary/20">
              <Link href="/vehicles/new">
                <Plus className="h-4 w-4 mr-2" />
                {t('dashboard.addFirstVehicle')}
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // GUARD 3: If no active vehicle selected, show selection prompt
  if (!activeVehicle) {
    return (
      <div className={`min-h-screen space-y-6 p-4 md:p-6 lg:p-8 ${`relative overflow-hidden bg-gradient-to-br from-[#0A0F18] via-[#111826] to-[#0F0F19]`} transition-colors duration-1000 flex items-center justify-center`}>
        <Card className="border-purple-500/20 bg-gradient-to-br from-purple-500/5 via-primary/5 to-transparent backdrop-blur-sm max-w-lg">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="relative">
                <Car className="h-16 w-16 text-primary" />
                <div className="absolute inset-0 animate-pulse bg-primary/20 rounded-full blur-xl -z-10" />
              </div>
            </div>
            <CardTitle className="text-2xl bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
              Select Your Vehicle
            </CardTitle>
            <CardDescription className="mt-2">
              Choose a vehicle to view your dashboard and AI insights
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Select 
              onValueChange={(vehicleId) => {
                setActiveVehicleId(vehicleId);
                localStorage.setItem("dashboard-activeVehicleId", vehicleId);
              }}
            >
              <SelectTrigger className="h-10 text-base" data-testid="select-vehicle-prompt">
                <SelectValue placeholder="Choose a vehicle..." />
              </SelectTrigger>
              <SelectContent>
                {vehicles.map((vehicle) => (
                  <SelectItem key={vehicle.id} value={vehicle.id}>
                    {vehicle.year} {vehicle.make} {vehicle.model}
                    {vehicle.nickname && ` - ${vehicle.nickname}`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground text-center">
              Or <Link href="/vehicles/new" className="text-primary hover:underline">add a new vehicle</Link>
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // NOW SAFE: activeVehicle is guaranteed to exist and vehicles has items

  function getBackgroundClasses(theme: BackgroundTheme): string {
    // Dark cyberpunk base for all themes
    const baseStyle = "relative overflow-hidden";
    
    switch (theme) {
      case "neon":
        // Subtle edge accents with neon blue
        return `${baseStyle} bg-gradient-to-br from-[#0A0F18] to-[#0F0F19] after:absolute after:inset-0 after:bg-gradient-to-r after:from-cyan-500/5 after:via-transparent after:to-cyan-500/5 after:pointer-events-none`;
      case "cyberpunk":
        // Subtle edge accents with pink
        return `${baseStyle} bg-gradient-to-br from-[#0A0F18] to-[#0F0F19] after:absolute after:inset-0 after:bg-gradient-to-r after:from-pink-500/5 after:via-transparent after:to-pink-500/5 after:pointer-events-none`;
      case "matrix":
        // Subtle edge accents with green
        return `${baseStyle} bg-gradient-to-br from-[#0A0F18] to-[#0F0F19] after:absolute after:inset-0 after:bg-gradient-to-r after:from-green-500/5 after:via-transparent after:to-green-500/5 after:pointer-events-none`;
      case "sunset":
        // Subtle edge accents with orange
        return `${baseStyle} bg-gradient-to-br from-[#0A0F18] to-[#0F0F19] after:absolute after:inset-0 after:bg-gradient-to-r after:from-orange-500/5 after:via-transparent after:to-orange-500/5 after:pointer-events-none`;
      case "default":
      default:
        return `${baseStyle} bg-gradient-to-br from-[#0A0F18] via-[#111826] to-[#0F0F19]`;
    }
  }

  function changeBackgroundTheme(theme: BackgroundTheme) {
    setBackgroundTheme(theme);
    localStorage.setItem("dashboard-background", theme);
  }

  // Main dashboard return with all content
  return (
    <div className={`min-h-screen ${getBackgroundClasses(backgroundTheme)} transition-colors duration-1000`} style={{
      background: "linear-gradient(145deg, #0A0F18 0%, #111826 60%, #0F0F19 100%)",
      backdropFilter: "blur(20px)",
    }}>
      {/* Centered container */}
      <div className="max-w-[1600px] mx-auto px-10 py-6 space-y-6">

      {/* Header with EvoSync presence - Command Center */}
      <div className="command-bar relative overflow-hidden rounded-2xl p-6 premium-transition">
        <div className="absolute -top-16 -right-16 w-80 h-80 bg-primary/5 rounded-full blur-2xl -z-10" />
        <div className="absolute -bottom-8 -left-8 w-56 h-56 bg-purple-500/5 rounded-full blur-2xl -z-10" />
        
        <div className="relative z-10 space-y-3">
          {/* Top Row: Title + Quick Actions */}
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex items-start gap-2 flex-1 min-w-0">
              <div className="relative flex-shrink-0">
                <Bot className="h-8 w-8 text-purple-500" />
                <div className="absolute -bottom-0.5 -right-0.5 h-2 w-2 bg-primary rounded-full animate-pulse" />
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-lg font-bold bg-gradient-to-r from-foreground via-primary to-purple-500 bg-clip-text text-transparent leading-tight">
                  {t('dashboard.title')}
                </h1>
                <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                  <Activity className="h-3 w-3 text-primary flex-shrink-0" />
                  {t('dashboard.subtitle')}
                </p>
              </div>
            </div>
            
            {/* Action Buttons - Compact Row */}
            <div className="flex flex-row gap-1.5 flex-wrap justify-end items-center">
              <Button asChild size="sm" className="bg-gradient-to-r from-purple-500 to-primary hover-elevate shadow-sm">
                <Link href="/ai-assistant" className="whitespace-nowrap">
                  <Sparkles className="h-3 w-3 mr-1" />
                  <span className="hidden sm:inline">{t('dashboard.talkToEvoSync')}</span>
                  <span className="sm:hidden">EvoSync</span>
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm" className="border-primary/20 hover-elevate shadow-sm" data-testid="button-3d-hologram">
                <Link href={activeVehicle 
                  ? `/car-hologram?car=${encodeURIComponent(`${activeVehicle.year} ${activeVehicle.make} ${activeVehicle.model}`)}`
                  : "/car-hologram"} className="whitespace-nowrap">
                  <Gauge className="h-3 w-3 mr-1" />
                  <span className="hidden sm:inline">{t('dashboard.hologramButton')}</span>
                  <span className="sm:hidden">3D</span>
                </Link>
              </Button>
              <Button asChild variant="outline" size="sm" className="border-primary/20 hover-elevate shadow-sm" data-testid="button-upcoming-maintenance">
                <Link href="/maintenance-plan" className="whitespace-nowrap bg-gradient-to-r from-primary/10 to-purple-500/10">
                  <Calendar className="h-3 w-3 mr-1" />
                  <span className="hidden sm:inline">Maintenance</span>
                  <span className="sm:hidden">Plan</span>
                </Link>
              </Button>
            </div>
          </div>

          {/* CRITICAL: Missing Maintenance History Alert for High-Mileage/Old Vehicles - HIDDEN: Replaced by System Status Card */}
          {false && isMaintenanceMissingRisk && (
            <div className="mt-4 p-4 rounded-xl bg-gradient-to-r from-red-600/30 via-orange-500/20 to-red-500/15 border border-red-500/50" data-testid="alert-missing-maintenance">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-red-500/30 animate-pulse">
                    <ShieldAlert className="h-6 w-6 text-red-400" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-red-400">Critical: No Maintenance History Detected</p>
                    <p className="text-xs text-muted-foreground">
                      Your {activeVehicle?.year} {activeVehicle?.make} {activeVehicle?.model} has {(activeVehicle?.currentMileage || 0).toLocaleString()} miles and is {vehicleAge} years old, but has no maintenance records. EvoSync cannot accurately predict component health without service history.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button 
                    asChild 
                    size="sm" 
                    className="neon-critical-glow bg-gradient-to-r from-red-500 to-orange-500 hover-elevate"
                    data-testid="button-add-maintenance-critical"
                  >
                    <Link href="/maintenance/new">
                      <Plus className="h-3 w-3 mr-1" />
                      Add Maintenance
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="border-red-500/30"
                    data-testid="button-import-maintenance"
                  >
                    <Link href="/maintenance/new">
                      Import Records
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* AI Health Alert - Auto-triggered when system drops below 50% */}
          {aiHealthAlert && (
            <div className="mt-4 p-4 rounded-xl bg-gradient-to-r from-red-500/20 via-orange-500/15 to-transparent border border-red-500/30 animate-pulse">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-red-500/20">
                    <AlertTriangle className="h-5 w-5 text-red-400" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-red-400">System Health Alert</p>
                    <p className="text-xs text-muted-foreground">
                      Your {aiHealthAlert.system} health dropped to {aiHealthAlert.score}%. Want help figuring out next steps?
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button 
                    asChild 
                    size="sm" 
                    className="bg-gradient-to-r from-red-500 to-orange-500 hover-elevate"
                    data-testid="button-ai-health-alert"
                  >
                    <Link href={`/ai-assistant?alert=${encodeURIComponent(`My ${aiHealthAlert.system} health is at ${aiHealthAlert.score}%. What should I do?`)}`}>
                      <Sparkles className="h-3 w-3 mr-1" />
                      Ask EvoSync
                    </Link>
                  </Button>
                  <button
                    type="button"
                    onClick={() => {
                      if (aiHealthAlert) {
                        // Add to dismissed set
                        setDismissedAlerts(prev => {
                          const updated = new Set(prev);
                          updated.add(aiHealthAlert.system);
                          return updated;
                        });
                      }
                      setAiHealthAlert(null);
                    }}
                    className="p-1 hover:bg-red-500/20 rounded transition-colors z-10 relative"
                    data-testid="button-dismiss-health-alert"
                    aria-label="Dismiss alert"
                  >
                    <X className="h-4 w-4 text-red-400" />
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* LEVEL 8.5: EvoSync Recommendations Card - Inline */}
          {proactiveInsights && !proactiveLoading && showProactiveCard && (proactiveInsights.upcoming?.length || proactiveInsights.overdue?.length || proactiveInsights.predicted?.length) > 0 && (
            <div className="w-full border-t border-primary/10 pt-2.5">
              <ProactiveMaintenanceCard
                upcoming={proactiveInsights.upcoming}
                overdue={proactiveInsights.overdue}
                predicted={proactiveInsights.predicted}
                isLoading={proactiveLoading}
                backgroundTheme={backgroundTheme}
                onDismiss={() => setShowProactiveCard(false)}
              />
            </div>
          )}

          {/* Next Booking Tile - Compact square tile under Maintenance */}
          <div className="w-full border-t border-primary/10 pt-2.5">
            <div className="max-w-xs">
              <NextBookingTile />
            </div>
          </div>
          
          {/* Bottom Row: Vehicle Selector + Description */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 pt-1 border-t border-primary/10">
            {vehicles && vehicles.length > 0 && (
              <div className="flex items-center gap-1.5 flex-1 min-w-0">
                <Select 
                  value={activeVehicle?.id || ""} 
                  onValueChange={(vehicleId) => {
                    setActiveVehicleId(vehicleId);
                    localStorage.setItem("dashboard-activeVehicleId", vehicleId);
                  }}
                >
                  <SelectTrigger className="h-9 text-sm border-primary/20" data-testid="select-vehicle-main">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {vehicles.map((vehicle) => (
                      <SelectItem key={vehicle.id} value={vehicle.id} data-testid={`vehicle-option-${vehicle.id}`}>
                        {vehicle.year} {vehicle.make} {vehicle.model}
                        {vehicle.nickname && ` - ${vehicle.nickname}`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            
            <p className="text-muted-foreground text-xs flex-1">
              {t('dashboard.description')}

            </p>
          </div>
        </div>
      </div>

      {/* Insight Detail Drawer */}
      <InsightDetailDrawer
        isOpen={!!selectedInsight}
        onClose={() => setSelectedInsight(null)}
        title={selectedInsight?.title || ''}
        summary={selectedInsight?.summary || ''}
        details={selectedInsight?.details || []}
        impact={selectedInsight?.impact}
      />

      {/* Vehicle Info Card - Premium Glass Header with VIN Pill */}
      {activeVehicle && (
        <div className="relative bg-white/5 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 shadow-[0_0_50px_rgba(0,255,255,0.05)] transition-all duration-300">
          {/* VIN Glass Pill - Top Right Corner */}
          {activeVehicle.vin && (
            <div className="absolute top-4 right-4 bg-white/5 backdrop-blur-md border border-white/10 px-4 py-1 rounded-full text-[11px] text-white/60 tracking-widest font-mono">
              VIN • {activeVehicle.vin.slice(0, 4)}***{activeVehicle.vin.slice(-4)}
            </div>
          )}

          <div className="space-y-3">
            {/* Vehicle Title */}
            <h2 className="text-2xl font-semibold text-white/90 pr-40">
              {activeVehicle.year} {activeVehicle.make} {activeVehicle.model}
              {activeVehicle.nickname && ` - ${activeVehicle.nickname}`}
            </h2>

            {/* Specs Row - Horizontal Layout */}
            <div className="flex gap-4 text-white/50 text-sm mt-2">
              <span>Mileage: {activeVehicle.currentMileage?.toLocaleString() || '0'} mi</span>
              <span>•</span>
              {activeVehicle.vehicleType === 'electric' ? (
                <span>Electric</span>
              ) : activeVehicle.vehicleType === 'hybrid' ? (
                <span>Hybrid</span>
              ) : activeVehicle.vehicleType === 'diesel' ? (
                <span>Diesel</span>
              ) : (
                <span>Gas</span>
              )}
            </div>

            {/* VIN Required Banner - Only show if no VIN */}
            {!activeVehicle.vin && (
              <div className="bg-amber-500/20 border border-amber-500/30 rounded-lg p-4 mt-3">
                <p className="text-sm text-amber-300 font-medium mb-3">Add your VIN to enable NHTSA Safety Intelligence</p>
                <Button asChild size="sm" variant="outline" className="border-amber-500/30 text-amber-300 hover:bg-amber-500/10">
                  <Link href={`/vehicles/${activeVehicle.id}/edit`}>
                    Add VIN
                  </Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3D Holographic Preview - Moved to top */}
      <Card className="hologram-container dashboard-card">
        <CardHeader className="pb-3 border-b border-primary/10">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-cyan-400" />
              <CardTitle className="text-base">3D Holographic Preview</CardTitle>
            </div>
            <Button asChild variant="outline" className="border-primary/20 glass-btn" size="sm">
              <Link href={activeVehicle 
                ? `/car-hologram?car=${encodeURIComponent(`${activeVehicle.year} ${activeVehicle.make} ${activeVehicle.model}`)}`
                : "/car-hologram"}>
                <Sparkles className="h-3 w-3 mr-1" />
                {t('dashboard.fullView')}
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="relative z-10 pt-2">
          <div className="hologram-grid" />
          <div className="hologram-viewer-container group">
            <CarHologramViewer 
              className="w-full h-full min-h-[200px] max-h-[400px]"
              autoRotate={true}
              initialDistance={0.65}
              modelPath={hologramModelPath || undefined}
            />
            {/* Circular Play/Pause Button on Hover */}
            <button 
              className="hologram-play-button"
              aria-label="Play/Pause hologram"
              data-testid="button-hologram-toggle"
            >
              <div className="h-5 w-5 flex items-center justify-center">
                <div className="h-2 w-2 bg-cyan-400 rounded-full" />
              </div>
            </button>
            
            {/* Bottom Info */}
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between pointer-events-none">
              <div className="flex items-center gap-1.5">
                <div className="h-1.5 w-1.5 bg-primary rounded-full animate-pulse" />
                <span className="text-xs font-medium text-primary/80">{t('dashboard.hologramActive')}</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <Bot className="h-3 w-3 text-purple-500" />
                <span>{t('dashboard.aiAnalysisReady')}</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Season Bar - New Redesigned Component */}
      <div className="w-full">
        <SeasonBar />
      </div>

      {/* EvoSync Predictive Maintenance Summary - Moved Above Analytics */}
      <div className="w-full">
        <EvoSyncPredictiveMaintenance systemHealth={systemHealth} />
      </div>

      {/* System Status Card - Consolidated Data Issues Alert */}
      {(() => {
        const hasNoMaintenance = vehicleMaintenanceRecords.length === 0;
        const lastMaintenanceDate = vehicleMaintenanceRecords.length > 0 
          ? Math.max(...vehicleMaintenanceRecords.map(r => new Date(r.date || 0).getTime()))
          : null;
        const daysSinceLastMaintenance = lastMaintenanceDate 
          ? Math.floor((Date.now() - lastMaintenanceDate) / (1000 * 60 * 60 * 24))
          : null;
        const isStaleData = daysSinceLastMaintenance && daysSinceLastMaintenance > 180; // 6 months
        const hasLowDataMode = systemHealth?.some((s: any) => s.dataMode === "estimated-low-data");

        // Determine which status to show
        let statusType = null;
        if (hasNoMaintenance) {
          statusType = "no-data";
        } else if (hasLowDataMode) {
          statusType = "low-confidence";
        } else if (isStaleData) {
          statusType = "stale-data";
        }

        if (!statusType) return null;

        const statusConfig: Record<string, { title: string; message: string; icon: React.ReactNode; colorBg: string; colorBorder: string; colorIcon: string }> = {
          "no-data": {
            title: "Critical Issue: No Maintenance Data Detected",
            message: "EvoSync cannot generate accurate health predictions without service history.",
            icon: <AlertOctagon className="h-5 w-5" />,
            colorBg: "bg-red-500/10",
            colorBorder: "border-red-500/30",
            colorIcon: "text-red-400"
          },
          "low-confidence": {
            title: "Low Confidence AI Estimates",
            message: "Current values are based only on mileage, vehicle age, and NHTSA datasets.",
            icon: <AlertCircle className="h-5 w-5" />,
            colorBg: "bg-amber-500/10",
            colorBorder: "border-amber-500/30",
            colorIcon: "text-amber-400"
          },
          "stale-data": {
            title: "Stale Maintenance Data",
            message: "Your maintenance data is outdated. Please update for accurate analysis.",
            icon: <Clock className="h-5 w-5" />,
            colorBg: "bg-blue-500/10",
            colorBorder: "border-blue-500/30",
            colorIcon: "text-blue-400"
          }
        };

        const config = statusConfig[statusType];

        return (
          <div className={`rounded-2xl p-6 ${config.colorBg} border ${config.colorBorder} backdrop-blur-xl`} style={{
            background: statusType === "no-data" 
              ? 'rgba(239, 68, 68, 0.05)'
              : statusType === "low-confidence"
              ? 'rgba(217, 119, 6, 0.05)'
              : 'rgba(59, 130, 246, 0.05)',
            backdropFilter: 'blur(12px)',
          }} data-testid={`card-system-status-${statusType}`}>
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <div className={`p-2.5 rounded-lg ${config.colorBg} border ${config.colorBorder}`}>
                  <div className={config.colorIcon}>
                    {config.icon}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className={`text-sm font-semibold mb-1 ${statusType === "no-data" ? "text-red-400" : statusType === "low-confidence" ? "text-amber-400" : "text-blue-400"}`}>
                    {config.title}
                  </h3>
                  <p className="text-xs text-white/60">
                    {config.message}
                  </p>
                </div>
              </div>
              <Button 
                asChild
                size="sm"
                className={statusType === "no-data" 
                  ? "w-full bg-gradient-to-r from-red-500/30 to-orange-500/30 border border-red-500/30 hover:bg-red-500/40 text-red-400 hover:text-red-300"
                  : statusType === "low-confidence"
                  ? "w-full bg-gradient-to-r from-amber-500/30 to-orange-500/30 border border-amber-500/30 hover:bg-amber-500/40 text-amber-400 hover:text-amber-300"
                  : "w-full bg-gradient-to-r from-blue-500/30 to-cyan-500/30 border border-blue-500/30 hover:bg-blue-500/40 text-blue-400 hover:text-blue-300"
                }
                data-testid="button-add-maintenance-status"
              >
                <Link href="/maintenance/add" className="flex items-center justify-center gap-2 w-full">
                  <Plus className="h-4 w-4" />
                  Add Maintenance
                </Link>
              </Button>
            </div>
          </div>
        );
      })()}

      {/* Baseline Mode Banner - For Vehicles Without Service History */}
      {missingServiceHistory && activeVehicle && (
        <Card className="border-cyan-500/30 bg-gradient-to-r from-cyan-500/10 via-blue-500/5 to-transparent">
          <CardContent className="pt-6 flex items-start gap-3">
            <Brain className="h-5 w-5 text-cyan-400 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-semibold text-cyan-700 dark:text-cyan-300">Baseline AI Mode</h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 uppercase tracking-wider font-medium">
                  Smart Estimates
                </span>
              </div>
              <p className="text-sm text-cyan-600 dark:text-cyan-400/80 mb-3">
                EvoSync is using baseline estimates based on your vehicle's age ({new Date().getFullYear() - (activeVehicle.year || 2020)} years) and mileage ({activeVehicle.currentMileage?.toLocaleString() || '0'} mi). 
                Run a quick calibration to improve accuracy, or add maintenance records for precision mode.
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <Button 
                  variant="default" 
                  size="sm" 
                  onClick={() => setShowCalibrationWizard(true)}
                  className="bg-cyan-600 hover:bg-cyan-700"
                  data-testid="button-quick-calibration"
                >
                  <Sparkles className="h-3.5 w-3.5 mr-1.5" />
                  Quick Calibration
                </Button>
                <Button asChild variant="outline" size="sm" className="border-cyan-500/30 hover:bg-cyan-500/10">
                  <Link href="/add-maintenance" data-testid="button-add-maintenance-history-banner">
                    Add Maintenance Records
                  </Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Precision Mode Indicator - For Vehicles With Real Service Data */}
      {!missingServiceHistory && activeVehicle && (
        activeVehicle.lastServiceMileage !== null || activeVehicle.lastServiceDate !== null
      ) && vehicleMaintenanceRecords.length > 0 && 
      vehicleMaintenanceRecords.some((record: MaintenanceRecord) => 
        (typeof record.mileage === 'number' && record.mileage > 0) || 
        (record.date != null)
      ) && (
        <div className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          <span className="text-sm text-emerald-400 font-medium">Precision Mode Active</span>
          <span className="text-xs text-emerald-400/60">
            — {vehicleMaintenanceRecords.length} service record{vehicleMaintenanceRecords.length !== 1 ? 's' : ''} analyzed
          </span>
        </div>
      )}

      {/* Calibration Wizard Dialog */}
      {activeVehicle && (
        <CalibrationWizard
          vehicleId={activeVehicle.id}
          vehicleName={`${activeVehicle.year} ${activeVehicle.make} ${activeVehicle.model}`}
          open={showCalibrationWizard}
          onOpenChange={setShowCalibrationWizard}
        />
      )}

      {/* Smart Analytics Section */}
      <CollapsibleGlassCard 
        title="Smart Analytics" 
        icon={<Brain className="h-5 w-5 text-purple-400" />}
        defaultOpen={true}
        testId="card-ai-insights"
      >
        <AdvancedAIInsights 
          vehicle={activeVehicle}
          vehicleId={activeVehicle?.id}
          predictions={aiPredictions?.predictions || aiPredictions || comprehensivePredictions}
          analytics={aiAnalytics || vehicleAnalytics}
          isMaintenanceMissingRisk={isMaintenanceMissingRisk}
        />
      </CollapsibleGlassCard>

      {/* Condition Diagnostics */}
      {activeVehicle && (
        <CollapsibleGlassCard 
          title="Condition & Diagnostics" 
          icon={<AlertCircle className="h-5 w-5 text-amber-400" />}
          defaultOpen={true}
          testId="card-condition"
        >
          <ConditionDiagnosticsCard 
            insights={vehicleInsights} 
            isLoading={vehicleInsightsLoading} 
          />
        </CollapsibleGlassCard>
      )}

      {/* NHTSA Safety & Recalls */}
      {activeVehicle && activeVehicle.vin && (
        <CollapsibleGlassCard 
          title="Safety & Recall Alerts" 
          icon={<AlertTriangle className="h-5 w-5 text-red-400" />}
          defaultOpen={true}
          testId="card-safety"
        >
          <NHTSASafetyCard vehicleId={activeVehicle.id} showNewRecallAnimation={newRecallsDetected} />
        </CollapsibleGlassCard>
      )}

      {/* NHTSA Intelligence Analysis */}
      {activeVehicle && activeVehicle.vin && (
        <CollapsibleGlassCard 
          title="NHTSA Intelligence Analysis" 
          icon={<Gauge className="h-5 w-5 text-cyan-400" />}
          defaultOpen={false}
          testId="card-nhtsa-intelligence"
        >
          <NHTSAIntelligenceCard vehicleId={activeVehicle.id} />
        </CollapsibleGlassCard>
      )}

      {/* System Risk Analysis - Vehicle System Health Grid */}
      <CollapsibleGlassCard 
        title="System Risk Analysis" 
        icon={<BarChart3 className="h-5 w-5 text-emerald-400" />}
        defaultOpen={true}
        testId="card-system-health"
      >
        <div id="vehicle-system-health">
      {systemHealthLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(12)].map((_, i) => <Skeleton key={i} className="h-24" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(() => {
            // Map system health array from backend to card display
            const systems = Array.isArray(systemHealth) ? systemHealth : [];
            const systemNames = ["Brakes", "Cooling", "Electrical", "Engine", "Exhaust", "Fuel", "Steering", "Suspension", "Tires", "Transmission", "Battery", "Air Filters"];
            
            // Helper: Calculate wear range based on health percentage
            const calculateWearRange = (healthPercent: number) => {
              const variance = 8;
              const wearPercent = 100 - healthPercent;
              const low = Math.max(0, Math.round(wearPercent - variance));
              const high = Math.min(100, Math.round(wearPercent + variance));
              return { low, high };
            };
            
            // Helper: Get confidence stars (1-5)
            const getConfidenceStars = (confidence: string, hasRecords: boolean) => {
              if (!hasRecords) return "★☆☆☆☆";
              if (confidence === "high") return "★★★★★";
              if (confidence === "medium") return "★★★☆☆";
              return "★★☆☆☆";
            };
            
            // Helper: Get reason text based on system and vehicle
            const getSystemReason = (systemName: string) => {
              const make = activeVehicle?.make || "this vehicle";
              const model = activeVehicle?.model || "";
              const reasons: Record<string, string> = {
                "Brakes": `Typical brake lifespan for ${make} ${model} is 30–50k miles.`,
                "Engine": `Oil change intervals for ${make} ${model} are typically 5–7.5k miles.`,
                "Tires": `Tire replacement for ${make} ${model} is recommended every 40–60k miles.`,
                "Battery": `Battery lifespan for ${make} ${model} averages 3–5 years.`,
                "Transmission": `Transmission fluid for ${make} ${model} should be changed every 30–60k miles.`,
                "Cooling": `Coolant flush for ${make} ${model} is recommended every 30k miles.`,
                "Electrical": `Electrical system based on ${make} ${model} service patterns.`,
                "Exhaust": `Exhaust system lifespan for ${make} ${model} is typically 5–7 years.`,
                "Fuel": `Fuel filter for ${make} ${model} should be replaced every 20–40k miles.`,
                "Steering": `Power steering fluid for ${make} ${model} every 50k miles.`,
                "Suspension": `Suspension components for ${make} ${model} last 60–100k miles.`,
                "Air Filters": `Air filter for ${make} ${model} should be replaced every 15–30k miles.`,
              };
              return reasons[systemName] || `Based on ${make} ${model} service patterns.`;
            };
            
            const hasMaintenanceRecords = vehicleMaintenanceRecords.length > 0;
            
            return systemNames.map((name) => {
              // Find matching system from backend or show placeholder
              const system = systems.find((s: any) => s.systemName === name);
              const healthPercent = system?.healthScore !== undefined ? system.healthScore : 50;
              const confidence = system?.confidence ?? "medium";
              const topFactors = system?.topFactors ? (Array.isArray(system.topFactors) ? system.topFactors : [system.topFactors]) : [];
              
              // Check if we should show "No Data Available" state
              const showNoData = !system && vehicleMaintenanceRecords.length === 0;
              
              // Use backend health range if available, otherwise calculate locally
              const wearRange = system?.healthRange 
                ? { low: system.healthRange[0], high: system.healthRange[1] }
                : calculateWearRange(healthPercent);
              
              // Use backend confidence stars (1-5) if available, otherwise derive from text
              const backendConfidenceStars = system?.confidenceStars;
              const confidenceStars = backendConfidenceStars 
                ? "★".repeat(backendConfidenceStars) + "☆".repeat(5 - backendConfidenceStars)
                : getConfidenceStars(confidence, hasMaintenanceRecords);
              
              // Use backend description as reason text if available
              const reasonText = system?.description || getSystemReason(name);
              
              // Check if this is low-data mode (estimated)
              const isLowDataMode = system?.dataMode === "estimated-low-data";
              
              let statusLabel = "Routine";
              let barColor = "bg-yellow-500";
              let glowColor = "shadow-sm shadow-yellow-500/15";
              
              if (showNoData) {
                statusLabel = "No Data";
                barColor = "bg-gray-500";
                glowColor = "shadow-sm shadow-gray-500/15";
              } else if (healthPercent >= 80) {
                statusLabel = "Good";
                barColor = "bg-green-500";
                glowColor = "shadow-sm shadow-green-500/15";
              } else if (healthPercent < 60) {
                statusLabel = "Warning";
                barColor = "bg-orange-500";
                glowColor = "shadow-sm shadow-orange-500/15";
              }
              
              // System description - show AI monitoring message or factors
              const systemDescription = showNoData
                ? "Add maintenance history to calculate this component's health."
                : (topFactors && topFactors.length > 0 
                    ? topFactors[0] 
                    : system?.description || "Live AI Monitoring Enabled");
              
              // Check if this system was recently updated (highlight animation)
              const isHighlighted = highlightedSystems.has(name);
              const highlightClass = isHighlighted 
                ? "ring-2 ring-cyan-400 ring-opacity-75 animate-pulse shadow-lg shadow-cyan-400/30" 
                : "";
              
              return (
                <SystemHealthTooltip
                  key={name}
                  systemName={name}
                  healthPercent={showNoData ? 0 : Math.round(healthPercent)}
                  confidence={showNoData ? "low" : confidence}
                  topFactors={showNoData ? ["No maintenance history available"] : topFactors}
                >
                  <div className={`border ${showNoData ? 'border-orange-500/20' : 'border-white/5'} bg-gradient-to-br from-white/4 to-white/[0.01] backdrop-blur-xl rounded-[20px] p-6 space-y-3 hover-elevate transition-all ${glowColor} ${highlightClass}`} data-testid={`card-system-health-${name}`}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-foreground">{name}</span>
                      <div className="flex items-center gap-1.5">
                        {isLowDataMode && !showNoData && (
                          <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30" data-testid={`pill-low-data-${name}`}>
                            Estimated
                          </span>
                        )}
                        {showNoData ? (
                          <span className="text-xs px-2 py-0.5 rounded-full bg-gray-500/20 text-gray-400 border border-gray-500/30">No Data</span>
                        ) : (
                          <StatusBadge status={statusLabel.toLowerCase()} label={statusLabel} />
                        )}
                      </div>
                    </div>
                    <div className="relative w-full bg-white/5 rounded-full h-2.5 overflow-hidden border border-white/5">
                      {/* Subtle pulse animation on left edge for live monitoring effect */}
                      {!showNoData && (
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-cyan-400/50 animate-pulse z-10" />
                      )}
                      <div 
                        className={`h-full ${barColor} transition-all duration-1000`}
                        style={{ width: showNoData ? '0%' : `${healthPercent}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <p className={`text-xs ${showNoData ? 'text-orange-400/80' : 'text-muted-foreground'}`}>{systemDescription}</p>
                      <p className="text-sm font-bold text-foreground">
                        {showNoData ? '—' : `${wearRange.low}–${wearRange.high}%`}
                      </p>
                    </div>
                    {/* Reason explanation and confidence */}
                    {!showNoData && (
                      <div className="space-y-1 pt-1 border-t border-white/5">
                        <p className="text-[10px] text-muted-foreground/70 leading-relaxed line-clamp-2">
                          {isLowDataMode 
                            ? "Estimate based on mileage + manufacturer data." 
                            : reasonText}
                        </p>
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-muted-foreground/50">Confidence:</span>
                          <span className="text-xs text-amber-400" data-testid={`confidence-${name}`}>{confidenceStars}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </SystemHealthTooltip>
              );
            });
          })()}
        </div>
      )}
        </div>
      </CollapsibleGlassCard>

      {/* Performance Insights */}
      {activeVehicle && (
        <CollapsibleGlassCard 
          title="Performance Insights" 
          icon={<Gauge className="h-5 w-5 text-cyan-400" />}
          defaultOpen={false}
          testId="card-performance"
        >
          <PerformanceInsightsCard key={activeVehicle.id} vehicleId={activeVehicle.id} />
        </CollapsibleGlassCard>
      )}

      {/* Vehicle Stats Section - 3 Cards Top Row, 1 Card Bottom */}
      <div className="space-y-7">
        {/* Section Title */}
        <div className="flex items-center gap-2.5">
          <BarChart3 className="h-5 w-5 text-emerald-400" />
          <h2 className="text-base font-semibold text-white tracking-tight">Vehicle Stats</h2>
        </div>

        {/* Top Row - 3 Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
          {/* Total Vehicles */}
          <div
            className="transition-all duration-300 hover:border-cyan-400/35 hover:shadow-[0_0_20px_rgba(0,255,255,0.08)]"
            style={{
              background: 'rgba(15, 20, 35, 0.45)',
              backdropFilter: 'blur(12px)',
              borderRadius: '14px',
              border: '1px solid rgba(40, 255, 240, 0.15)',
              boxShadow: '0 0 12px rgba(0, 255, 255, 0.05)',
              padding: '20px'
            }}
            data-testid="card-stat-0"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-medium text-cyan-400/60 uppercase tracking-widest">Total Vehicles</p>
                <Car className="h-4 w-4 text-cyan-400/40" />
              </div>
              <p className="text-2xl font-bold text-white">{stats.totalVehicles}</p>
              <p className="text-xs text-white/40">Registered</p>
            </div>
          </div>

          {/* Services This Month */}
          <div
            className="transition-all duration-300 hover:border-emerald-400/35 hover:shadow-[0_0_20px_rgba(16,185,129,0.08)]"
            style={{
              background: 'rgba(15, 20, 35, 0.45)',
              backdropFilter: 'blur(12px)',
              borderRadius: '14px',
              border: '1px solid rgba(40, 255, 240, 0.15)',
              boxShadow: '0 0 12px rgba(0, 255, 255, 0.05)',
              padding: '20px'
            }}
            data-testid="card-stat-1"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-medium text-emerald-400/60 uppercase tracking-widest">Services This Month</p>
                <Wrench className="h-4 w-4 text-emerald-400/40" />
              </div>
              <p className="text-2xl font-bold text-white">{stats.servicesThisMonth}</p>
              <p className="text-xs text-white/40">Completed</p>
            </div>
          </div>

          {/* Next Service Due */}
          <div
            className="transition-all duration-300 hover:border-amber-400/35 hover:shadow-[0_0_20px_rgba(245,158,11,0.08)]"
            style={{
              background: 'rgba(15, 20, 35, 0.45)',
              backdropFilter: 'blur(12px)',
              borderRadius: '14px',
              border: '1px solid rgba(40, 255, 240, 0.15)',
              boxShadow: '0 0 12px rgba(0, 255, 255, 0.05)',
              padding: '20px'
            }}
            data-testid="card-stat-2"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-medium text-amber-400/60 uppercase tracking-widest">Next Service</p>
                <Calendar className="h-4 w-4 text-amber-400/40" />
              </div>
              <p className="text-lg font-bold text-white truncate">{nextServiceText}</p>
              <p className="text-xs text-white/40 truncate">{nextServiceDescription}</p>
            </div>
          </div>
        </div>

        {/* Bottom Row - Full Width Total Mileage */}
        <div
          className="transition-all duration-300 hover:border-purple-400/35 hover:shadow-[0_0_20px_rgba(168,85,247,0.08)]"
          style={{
            background: 'rgba(15, 20, 35, 0.45)',
            backdropFilter: 'blur(12px)',
            borderRadius: '14px',
            border: '1px solid rgba(40, 255, 240, 0.15)',
            boxShadow: '0 0 12px rgba(0, 255, 255, 0.05)',
            padding: '20px'
          }}
          data-testid="card-stat-3"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-medium text-purple-400/60 uppercase tracking-widest">Total Mileage</p>
              <TrendingUp className="h-4 w-4 text-purple-400/40" />
            </div>
            <p className="text-2xl font-bold text-white">{stats.totalMileage.toLocaleString()} mi</p>
            <p className="text-xs text-white/40">
              {activeVehicle ? `${activeVehicle.year} ${activeVehicle.make}` : 'All Vehicles'}
            </p>
          </div>
        </div>
      </div>

      </div>
    </div>
  );
}
