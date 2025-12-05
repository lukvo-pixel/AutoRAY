import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { modifications, modCategories } from "@/data/modifications";
import { useLocation, useRoute } from "wouter";
import { ChevronLeft } from "lucide-react";

export default function ModificationDetail() {
  const [match, params] = useRoute("/modifications/:category/:modId");
  const [, navigate] = useLocation();
  const category = params?.category as string;
  const modId = params?.modId as string;

  const mod = modifications.find(m => m.id === modId);
  const categoryInfo = modCategories.find(c => c.id === category);

  if (!match || !mod || !categoryInfo) {
    return (
      <div className="min-h-screen p-6 flex items-center justify-center">
        <p className="text-muted-foreground">Modification not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 space-y-8">
      {/* Header */}
      <div className="space-y-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate(`/modifications/${category}`)}
          className="gap-2"
          data-testid="button-back-to-category"
        >
          <ChevronLeft className="h-4 w-4" />
          ← Back to {categoryInfo.name}
        </Button>

        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <h1 className="text-4xl font-bold text-white">{mod.name}</h1>
            <Badge variant="outline">{mod.difficulty}</Badge>
          </div>
          <p className="text-gray-400">{categoryInfo.name}</p>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Description */}
        <div className="lg:col-span-2 space-y-6">
          <Card
            style={{
              background: "var(--box-bg)",
              border: "1px solid var(--box-border)",
              boxShadow: "var(--box-shadow)",
            }}
          >
            <CardHeader>
              <CardTitle className="text-lg">Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm leading-relaxed text-foreground">{mod.description}</p>
            </CardContent>
          </Card>

          {/* Performance Gains */}
          {mod.hpGain && (
            <Card
              style={{
                background: "var(--box-bg)",
                border: "1px solid var(--box-border)",
                boxShadow: "var(--box-shadow)",
              }}
            >
              <CardHeader>
                <CardTitle className="text-lg">Performance Gains</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Horsepower</p>
                  <p className="text-2xl font-bold text-primary">
                    +{mod.hpGain.min}-{mod.hpGain.max} HP
                  </p>
                  {mod.hpGain.note && <p className="text-xs text-muted-foreground mt-2">{mod.hpGain.note}</p>}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Pros & Cons */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card
              style={{
                background: "var(--box-bg)",
                border: "1px solid var(--box-border)",
                boxShadow: "var(--box-shadow)",
              }}
            >
              <CardHeader>
                <CardTitle className="text-lg">Pros</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {mod.pros.map((pro, i) => (
                    <li key={i} className="flex gap-2 text-sm">
                      <span className="text-primary">+</span>
                      <span className="text-foreground">{pro}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card
              style={{
                background: "var(--box-bg)",
                border: "1px solid var(--box-border)",
                boxShadow: "var(--box-shadow)",
              }}
            >
              <CardHeader>
                <CardTitle className="text-lg">Cons</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {mod.cons.map((con, i) => (
                    <li key={i} className="flex gap-2 text-sm">
                      <span className="text-destructive">−</span>
                      <span className="text-foreground">{con}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Right: Details Panel */}
        <div className="space-y-4">
          <Card
            style={{
              background: "var(--box-bg)",
              border: "1px solid var(--box-border)",
              boxShadow: "var(--box-shadow)",
            }}
          >
            <CardHeader>
              <CardTitle className="text-lg">Installation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Difficulty</p>
                <Badge
                  variant={
                    mod.difficulty === "Easy"
                      ? "default"
                      : mod.difficulty === "Medium"
                      ? "secondary"
                      : "destructive"
                  }
                >
                  {mod.difficulty}
                </Badge>
              </div>

              <div>
                <p className="text-xs text-muted-foreground mb-1">When to Install</p>
                <p className="text-sm font-medium text-foreground">{mod.whenToInstall}</p>
              </div>
            </CardContent>
          </Card>

          <Card
            style={{
              background: "var(--box-bg)",
              border: "1px solid var(--box-border)",
              boxShadow: "var(--box-shadow)",
            }}
          >
            <CardHeader>
              <CardTitle className="text-lg">Cost</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold text-primary">
                ${mod.costRange.min.toLocaleString()}-${mod.costRange.max.toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground mt-2">Estimated price range for this modification</p>
            </CardContent>
          </Card>

          <Button
            onClick={() => navigate(`/ai-assistant?alert=Tell%20me%20more%20about%20${mod.name}`)}
            className="w-full"
            data-testid="button-ask-ai-about-mod"
          >
            Ask EvoSync About This
          </Button>
        </div>
      </div>
    </div>
  );
}
