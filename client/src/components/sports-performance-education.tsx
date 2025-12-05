import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ChevronDown, Gauge, Zap, Wind, Volume2, AlertCircle } from "lucide-react";

interface PerformanceAnalysis {
  hp: number;
  torque: number;
  powerToWeight: number;
  zeroToSixty: number;
  rating: string;
}

interface Props {
  onAnalyzeClick?: (data: PerformanceAnalysis) => void;
  vehicleData?: {
    horsepower?: number;
    torque?: number;
    curbWeight?: number;
    zero60Time?: number;
  };
}

export function SportsPerformanceEducation({ onAnalyzeClick, vehicleData }: Props) {
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [showAnalysisModal, setShowAnalysisModal] = useState(false);
  const [analysis, setAnalysis] = useState<PerformanceAnalysis | null>(null);

  const educationCards = [
    {
      title: "Horsepower vs Torque",
      icon: Zap,
      description: "Horsepower measures power output (speed), while torque measures rotational force (acceleration). Both matter for performance.",
      details: "HP = how fast, Torque = how quickly you get there"
    },
    {
      title: "Power-to-Weight Ratio",
      icon: Gauge,
      description: "Calculated as HP ÷ Weight. Higher ratios mean better acceleration and performance.",
      details: "0.10+ = High Performance, 0.05-0.08 = Moderate"
    },
    {
      title: "Turbo vs Supercharger",
      icon: Wind,
      description: "Turbochargers use exhaust gas; superchargers use engine power. Both increase performance.",
      details: "Turbo = faster at high RPM, Supercharger = immediate boost"
    },
    {
      title: "Aerodynamics Explained",
      icon: Volume2,
      description: "Downforce improves grip at speed. Drag reduces top speed. Balance is key.",
      details: "Lower drag = higher top speed, More downforce = better cornering"
    }
  ];

  const topicLibrary = [
    {
      category: "Engine Tech",
      topics: [
        "Engine displacement and cylinders",
        "Compression ratio basics",
        "Fuel octane ratings",
        "Forced induction (Turbo/Supercharger)",
        "Natural aspiration advantages"
      ]
    },
    {
      category: "Drivetrain",
      topics: [
        "RWD vs FWD vs AWD handling",
        "Transmission types (Manual/Auto/CVT)",
        "Differential systems",
        "Traction control impact",
        "Launch control techniques"
      ]
    },
    {
      category: "Track Performance",
      topics: [
        "Braking techniques",
        "Cornering dynamics",
        "Tire grip and slip angles",
        "Weight distribution",
        "Race line optimization"
      ]
    },
    {
      category: "Exhaust & Sound",
      topics: [
        "Exhaust system types",
        "Backpressure and scavenging",
        "Sound engineering",
        "Resonance frequencies",
        "Performance gains from exhaust"
      ]
    }
  ];

  const analyzeSportsCar = () => {
    if (!vehicleData) {
      setAnalysis(null);
      setShowAnalysisModal(true);
      return;
    }

    const hp = vehicleData.horsepower || 0;
    const torque = vehicleData.torque || 0;
    const weight = vehicleData.curbWeight || 3500;
    const pwRatio = hp / weight;
    const z60 = vehicleData.zero60Time || 8;

    let rating = "Poor";
    if (pwRatio > 0.13) rating = "Track Level";
    else if (pwRatio >= 0.10) rating = "High Performance";
    else if (pwRatio >= 0.08) rating = "Strong";
    else if (pwRatio >= 0.05) rating = "Moderate";

    const performanceData: PerformanceAnalysis = {
      hp,
      torque,
      powerToWeight: Math.round(pwRatio * 10000) / 10000,
      zeroToSixty: z60,
      rating
    };

    setAnalysis(performanceData);
    setShowAnalysisModal(true);
    onAnalyzeClick?.(performanceData);
  };

  return (
    <div className="w-full space-y-6">
      {/* Header */}
      <div className="space-y-2">
        <h2 className="text-3xl font-bold text-white">Sports Performance Education</h2>
        <p className="text-white/60">Learn essential performance concepts for sports car enthusiasts.</p>
      </div>

      {/* Education Cards - 4 Column Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {educationCards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <Card
              key={idx}
              style={{
                background: 'var(--box-bg)',
                borderColor: 'var(--box-border)',
                boxShadow: 'var(--box-shadow)'
              }}
              className="border hover-elevate transition-all duration-1000"
            >
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <Icon className="h-5 w-5 text-cyan-400" />
                  <CardTitle className="text-base text-white">{card.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-sm text-white/80">{card.description}</p>
                <p className="text-xs text-cyan-400/80 font-mono">{card.details}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Topic Library */}
      <div className="space-y-3">
        <h3 className="text-xl font-semibold text-white">Topic Library</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {topicLibrary.map((item, idx) => (
            <Card
              key={idx}
              style={{
                background: 'var(--box-bg)',
                borderColor: 'var(--box-border)',
                boxShadow: 'var(--box-shadow)'
              }}
              className="border cursor-pointer hover-elevate transition-all duration-1000"
              onClick={() => setExpandedCategory(expandedCategory === item.category ? null : item.category)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base text-white">{item.category}</CardTitle>
                  <ChevronDown
                    className={`h-4 w-4 text-cyan-400 transition-transform duration-1000 ${
                      expandedCategory === item.category ? 'rotate-180' : ''
                    }`}
                  />
                </div>
              </CardHeader>
              {expandedCategory === item.category && (
                <CardContent className="space-y-2 pt-0">
                  <ul className="space-y-1">
                    {item.topics.map((topic, topicIdx) => (
                      <li key={topicIdx} className="text-sm text-white/70 flex items-start gap-2">
                        <span className="text-cyan-400 mt-1">•</span>
                        <span>{topic}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      </div>

      {/* Analyze Button */}
      <div className="flex justify-center pt-4">
        <Button
          onClick={analyzeSportsCar}
          size="lg"
          className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white border border-cyan-400/50 shadow-lg shadow-cyan-500/30"
          data-testid="button-analyze-sports-car"
        >
          <Gauge className="h-4 w-4 mr-2" />
          Analyze My Sports Car
        </Button>
      </div>

      {/* Analysis Modal */}
      <Dialog open={showAnalysisModal} onOpenChange={setShowAnalysisModal}>
        <DialogContent className="max-w-md" style={{ background: 'var(--box-bg)', borderColor: 'var(--box-border)' }} className="border">
          <DialogHeader>
            <DialogTitle className="text-white">Your Sports Car Analysis</DialogTitle>
          </DialogHeader>

          {analysis ? (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1 p-3 rounded-lg bg-white/5 border border-white/10">
                  <p className="text-xs text-white/60">Horsepower</p>
                  <p className="text-2xl font-bold text-cyan-400">{analysis.hp}</p>
                </div>
                <div className="space-y-1 p-3 rounded-lg bg-white/5 border border-white/10">
                  <p className="text-xs text-white/60">Torque</p>
                  <p className="text-2xl font-bold text-cyan-400">{analysis.torque}</p>
                </div>
                <div className="space-y-1 p-3 rounded-lg bg-white/5 border border-white/10">
                  <p className="text-xs text-white/60">Power/Weight</p>
                  <p className="text-2xl font-bold text-cyan-400">{analysis.powerToWeight}</p>
                </div>
                <div className="space-y-1 p-3 rounded-lg bg-white/5 border border-white/10">
                  <p className="text-xs text-white/60">0–60 mph</p>
                  <p className="text-2xl font-bold text-cyan-400">{analysis.zeroToSixty}s</p>
                </div>
              </div>

              <div className="p-4 rounded-lg bg-cyan-500/10 border border-cyan-500/30">
                <p className="text-sm font-semibold text-cyan-400">Performance Rating</p>
                <p className="text-lg font-bold text-cyan-300 mt-1">{analysis.rating}</p>
              </div>

              <p className="text-sm text-white/70">
                Your vehicle's power-to-weight ratio of {analysis.powerToWeight} hp/lb puts it in the {analysis.rating} category.
              </p>
            </div>
          ) : (
            <div className="flex items-center gap-2 p-4 rounded-lg bg-yellow-500/10 border border-yellow-500/30">
              <AlertCircle className="h-4 w-4 text-yellow-500 flex-shrink-0" />
              <p className="text-sm text-yellow-500/90">Add a vehicle to your dashboard to analyze performance data.</p>
            </div>
          )}

          <div className="flex gap-2 pt-4">
            <Button
              onClick={() => setShowAnalysisModal(false)}
              variant="outline"
              className="flex-1 border-white/10 text-white hover:bg-white/5"
              data-testid="button-close-analysis"
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
