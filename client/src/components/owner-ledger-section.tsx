import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Calendar, Gauge, DollarSign, CheckCircle2, Clock } from "lucide-react";
import { format } from "date-fns";
import { ReceiptUploadModal } from "./receipt-upload-modal";

interface ServiceEntry {
  id: string;
  date: string;
  mileage: number;
  service: string;
  location: string;
  cost: number;
  verified: 'self-logged' | 'receipt-verified';
}

interface OwnerLedgerSectionProps {
  onAddEntry?: (entry: Omit<ServiceEntry, 'id' | 'verified'>) => void;
}

const mockEntries: ServiceEntry[] = [
  {
    id: '1',
    date: '2025-11-15',
    mileage: 45230,
    service: 'Oil & Filter Change',
    location: 'Local Auto Shop',
    cost: 65,
    verified: 'receipt-verified'
  },
  {
    id: '2',
    date: '2025-10-20',
    mileage: 43900,
    service: 'Tire Rotation',
    location: 'Self-Service',
    cost: 0,
    verified: 'self-logged'
  },
  {
    id: '3',
    date: '2025-09-10',
    mileage: 41500,
    service: 'Brake Fluid Top-off',
    location: 'Quick Lube',
    cost: 25,
    verified: 'receipt-verified'
  }
];

export function OwnerLedgerSection({ onAddEntry }: OwnerLedgerSectionProps) {
  const [isAddingEntry, setIsAddingEntry] = useState(false);
  const [entries, setEntries] = useState<ServiceEntry[]>(mockEntries);

  const handleAddEntry = (newEntry: {
    date: string;
    mileage: number;
    service: string;
    location: string;
    cost: number;
    receipt?: string;
  }) => {
    const entry: ServiceEntry = {
      id: Date.now().toString(),
      ...newEntry,
      verified: newEntry.receipt ? 'receipt-verified' : 'self-logged'
    };
    setEntries([entry, ...entries]);
    onAddEntry?.(newEntry);
  };

  return (
    <Card className="border-purple-500/20 bg-gradient-to-br from-purple-500/5 via-primary/5 to-transparent backdrop-blur-sm relative">
      <div className="absolute -top-20 -right-20 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse -z-10 pointer-events-none" />
      
      <CardHeader className="relative z-10">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Calendar className="h-5 w-5 text-purple-500" />
              <CardTitle className="text-lg">Owner Maintenance Ledger</CardTitle>
              <Badge variant="outline" className="border-purple-500/30 text-purple-500 text-xs">
                {entries.length} Services
              </Badge>
            </div>
            <CardDescription className="text-xs">
              Track and verify your vehicle's service history
            </CardDescription>
          </div>
          <Button 
            size="sm" 
            className="bg-gradient-to-r from-purple-500 to-primary hover-elevate"
            onClick={() => setIsAddingEntry(true)}
            data-testid="button-add-service"
          >
            <Plus className="h-3 w-3 mr-2" />
            Add Service
          </Button>
        </div>
      </CardHeader>

      <CardContent className="relative z-10">
        <ReceiptUploadModal
          isOpen={isAddingEntry}
          onClose={() => setIsAddingEntry(false)}
          onSave={handleAddEntry}
        />
        {entries.length > 0 ? (
          <div className="space-y-2">
            {entries.map((entry) => (
              <div
                key={entry.id}
                className="p-3 rounded-lg border border-purple-500/20 bg-purple-500/5 backdrop-blur-sm hover-elevate"
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex-1">
                    <p className="text-sm font-semibold">{entry.service}</p>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                      <Calendar className="h-3 w-3" />
                      {format(new Date(entry.date), 'MMM d, yyyy')}
                      <span className="mx-1">•</span>
                      <Gauge className="h-3 w-3" />
                      {entry.mileage.toLocaleString()} mi
                    </div>
                  </div>
                  <div className="text-right">
                    {entry.cost > 0 && (
                      <div className="flex items-center gap-1 text-sm font-semibold mb-1">
                        <DollarSign className="h-3 w-3" />
                        {entry.cost}
                      </div>
                    )}
                    <Badge 
                      variant="outline" 
                      className={`text-xs ${
                        entry.verified === 'receipt-verified' 
                          ? 'border-green-500/30 text-green-500' 
                          : 'border-yellow-500/30 text-yellow-500'
                      }`}
                    >
                      {entry.verified === 'receipt-verified' ? (
                        <>
                          <CheckCircle2 className="h-2.5 w-2.5 mr-1" />
                          Verified
                        </>
                      ) : (
                        <>
                          <Clock className="h-2.5 w-2.5 mr-1" />
                          Self-logged
                        </>
                      )}
                    </Badge>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">{entry.location}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 px-4">
            <Calendar className="h-8 w-8 text-purple-500/50 mx-auto mb-3" />
            <p className="text-sm font-medium text-muted-foreground mb-3">
              No service records yet
            </p>
            <p className="text-xs text-muted-foreground mb-4">
              Start logging your vehicle maintenance to build a verified service history
            </p>
            <Button size="sm" variant="outline" className="border-purple-500/30">
              <Plus className="h-3 w-3 mr-2" />
              Add First Service
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
