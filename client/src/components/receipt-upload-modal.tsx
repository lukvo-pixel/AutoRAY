import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Calendar, Gauge, FileUp, X } from "lucide-react";
import { format } from "date-fns";

interface ReceiptUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (entry: {
    date: string;
    mileage: number;
    service: string;
    location: string;
    cost: number;
    receipt?: string;
  }) => void;
}

export function ReceiptUploadModal({ isOpen, onClose, onSave }: ReceiptUploadModalProps) {
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [mileage, setMileage] = useState("");
  const [service, setService] = useState("");
  const [location, setLocation] = useState("");
  const [cost, setCost] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFileName(file.name);
    }
  };

  const handleSave = () => {
    if (!date || !mileage || !service || !location) {
      return;
    }

    onSave({
      date,
      mileage: parseInt(mileage),
      service,
      location,
      cost: cost ? parseFloat(cost) : 0,
      receipt: fileName || undefined,
    });

    // Reset form
    setDate(format(new Date(), "yyyy-MM-dd"));
    setMileage("");
    setService("");
    setLocation("");
    setCost("");
    setFileName(null);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Service Entry</DialogTitle>
          <DialogDescription>
            Log a new maintenance service and upload receipt for verification
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Date */}
          <div className="space-y-2">
            <Label htmlFor="date" className="flex items-center gap-2 text-xs">
              <Calendar className="h-3 w-3" />
              Service Date
            </Label>
            <Input
              id="date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="h-8"
              data-testid="input-service-date"
            />
          </div>

          {/* Mileage */}
          <div className="space-y-2">
            <Label htmlFor="mileage" className="flex items-center gap-2 text-xs">
              <Gauge className="h-3 w-3" />
              Mileage
            </Label>
            <Input
              id="mileage"
              type="number"
              placeholder="Enter mileage in miles"
              value={mileage}
              onChange={(e) => setMileage(e.target.value)}
              className="h-8"
              data-testid="input-mileage"
            />
          </div>

          {/* Service Summary */}
          <div className="space-y-2">
            <Label htmlFor="service" className="text-xs">
              Service Summary
            </Label>
            <Textarea
              id="service"
              placeholder="E.g., Oil change, tire rotation, brake inspection"
              value={service}
              onChange={(e) => setService(e.target.value)}
              className="min-h-20 resize-none text-xs"
              data-testid="input-service-summary"
            />
          </div>

          {/* Shop Name */}
          <div className="space-y-2">
            <Label htmlFor="location" className="text-xs">
              Shop Name / Location
            </Label>
            <Input
              id="location"
              placeholder="E.g., Local Auto Shop, DIY at home"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="h-8"
              data-testid="input-shop-location"
            />
          </div>

          {/* Cost */}
          <div className="space-y-2">
            <Label htmlFor="cost" className="text-xs">
              Cost (Optional)
            </Label>
            <Input
              id="cost"
              type="number"
              placeholder="Enter amount or leave blank"
              value={cost}
              onChange={(e) => setCost(e.target.value)}
              className="h-8"
              data-testid="input-cost"
            />
          </div>

          {/* File Upload */}
          <div className="space-y-2">
            <Label htmlFor="receipt" className="flex items-center gap-2 text-xs">
              <FileUp className="h-3 w-3" />
              Upload Receipt (Optional)
            </Label>
            <div className="flex items-center gap-2">
              <Input
                id="receipt"
                type="file"
                onChange={handleFileSelect}
                className="h-8"
                data-testid="input-receipt-file"
              />
              {fileName && (
                <button
                  onClick={() => setFileName(null)}
                  className="p-1 hover:bg-destructive/10 rounded"
                  data-testid="button-clear-file"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            {fileName && (
              <p className="text-xs text-muted-foreground">
                Selected: {fileName}
              </p>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 justify-end pt-4">
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            data-testid="button-cancel-receipt"
          >
            Cancel
          </Button>
          <Button
            size="sm"
            onClick={handleSave}
            disabled={!date || !mileage || !service || !location}
            className="bg-gradient-to-r from-purple-500 to-primary"
            data-testid="button-save-receipt"
          >
            Save Entry
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
