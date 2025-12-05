import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getModsByCategory, modCategories } from "@/data/modifications";
import { useLocation, useRoute } from "wouter";
import { ChevronLeft, HelpCircle } from "lucide-react";

export default function ModificationsCategory() {
  const [match, params] = useRoute("/modifications/:category");
  const [, navigate] = useLocation();
  const category = params?.category as string;

  const categoryInfo = modCategories.find(c => c.id === category);
  const mods = getModsByCategory(category);

  if (!match || !categoryInfo) {
    return (
      <div className="min-h-screen p-6 flex items-center justify-center">
        <p className="text-muted-foreground">Category not found</p>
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
          onClick={() => navigate("/knowledge-grid/modifications")}
          className="gap-2"
          data-testid="button-back-to-modifications"
        >
          <ChevronLeft className="h-4 w-4" />
          ← Back to Modifications
        </Button>

        <div className="space-y-2">
          <h1 className="text-4xl font-bold text-white">{categoryInfo.name}</h1>
          <p className="text-gray-400">{categoryInfo.description}</p>
        </div>
      </div>

      {/* Modifications Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {mods.map(mod => (
          <Card
            key={mod.id}
            className="cursor-pointer hover-elevate transition-all"
            onClick={() => navigate(`/modifications/${category}/${mod.id}`)}
            data-testid={`card-modification-${mod.id}`}
            style={{
              background: "var(--box-bg)",
              border: "1px solid var(--box-border)",
              boxShadow: "var(--box-shadow)",
            }}
          >
            <CardHeader>
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-lg">{mod.name}</CardTitle>
                  <Badge variant="outline" className="text-xs">
                    {mod.difficulty}
                  </Badge>
                </div>
                {mod.hpGain && (
                  <p className="text-xs text-primary font-medium">
                    +{mod.hpGain.min}-{mod.hpGain.max} HP
                  </p>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm text-muted-foreground">{mod.description}</p>

              <div className="space-y-2">
                <div>
                  <p className="text-xs font-medium text-muted-foreground">Cost Range</p>
                  <p className="text-sm">${mod.costRange.min.toLocaleString()}-${mod.costRange.max.toLocaleString()}</p>
                </div>

                <div>
                  <p className="text-xs font-medium text-muted-foreground">When to Install</p>
                  <p className="text-sm">{mod.whenToInstall}</p>
                </div>
              </div>

              <Button
                variant="ghost"
                size="sm"
                className="w-full gap-2"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate(`/modifications/${category}/${mod.id}`);
                }}
                data-testid={`button-view-mod-${mod.id}`}
              >
                <HelpCircle className="h-4 w-4" />
                Full Details
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
