import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DetailItem {
  label: string;
  value: string;
}

interface InsightDetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  summary: string;
  details?: DetailItem[];
  impact?: string;
}

export function InsightDetailDrawer({
  isOpen,
  onClose,
  title,
  summary,
  details = [],
  impact
}: InsightDetailDrawerProps) {
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
        onClick={onClose}
      />

      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-full max-w-md bg-background border-l border-primary/20 shadow-2xl z-50 flex flex-col animate-in slide-in-from-right">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 p-6 border-b border-primary/10">
          <h2 className="text-xl font-semibold">{title}</h2>
          <Button 
            variant="ghost" 
            size="icon"
            onClick={onClose}
            data-testid="button-close-insight-drawer"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Summary */}
          <div>
            <h3 className="text-sm font-semibold mb-2">Overview</h3>
            <p className="text-sm text-muted-foreground">{summary}</p>
          </div>

          {/* Details */}
          {details.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold mb-3">Details</h3>
              <div className="space-y-3">
                {details.map((detail, idx) => (
                  <div key={idx} className="p-3 rounded-lg border border-primary/10 bg-primary/5">
                    <p className="text-xs font-medium text-muted-foreground mb-1">
                      {detail.label}
                    </p>
                    <p className="text-sm font-semibold">{detail.value}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Impact */}
          {impact && (
            <div>
              <h3 className="text-sm font-semibold mb-2 text-orange-500">⚠️ Potential Impact</h3>
              <p className="text-sm text-muted-foreground">{impact}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-primary/10 p-6">
          <Button 
            className="w-full bg-gradient-to-r from-primary to-purple-500 hover-elevate"
            onClick={onClose}
          >
            Close
          </Button>
        </div>
      </div>
    </>
  );
}
