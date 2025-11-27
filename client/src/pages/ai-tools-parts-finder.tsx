import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search as SearchIcon, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function AIPartsFinder() {
  const { toast } = useToast();
  const [partName, setPartName] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const findParts = async () => {
    if (!partName) {
      toast({ title: "Missing Info", description: "Enter a part name", variant: "destructive" });
      return;
    }

    setLoading(true);
    try {
      const response: any = await apiRequest("POST", "/api/ai/find-parts", { partName });
      const json = await response.json();
      if (json?.results) {
        setResults(json.results);
        toast({ title: "Success", description: `Found ${json.results.length} parts` });
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to find parts", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
          <SearchIcon className="h-8 w-8 text-primary" />
          AI Parts Finder
        </h1>
        <p className="text-muted-foreground">Search AutoZone, O'Reilly, Amazon and compare prices</p>
      </div>

      <Card className="p-6 space-y-4">
        <div className="flex gap-2">
          <Input
            placeholder="e.g., Spark Plugs, Brake Pads, Air Filter..."
            value={partName}
            onChange={(e) => setPartName(e.target.value)}
            data-testid="input-part-name"
          />
          <Button onClick={findParts} disabled={loading} data-testid="button-search-parts">
            {loading ? "Searching..." : "Search"}
          </Button>
        </div>
      </Card>

      {results.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold">Search Results</h2>
          {results.map((result, idx) => (
            <Card key={idx} className="p-4 space-y-3" data-testid={`card-part-result-${idx}`}>
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="font-bold">{result.name}</h3>
                  <p className="text-sm text-muted-foreground">{result.source}</p>
                </div>
                <Badge>${result.price}</Badge>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open(result.link, "_blank")}
                data-testid={`button-view-part-${idx}`}
              >
                <ExternalLink className="h-3 w-3 mr-1" /> View on {result.source}
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
