import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Sparkles, Wrench, Droplets, Settings, CheckCircle2, ChevronRight, ChevronLeft } from "lucide-react";

interface CalibrationWizardProps {
  vehicleId: string;
  vehicleName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onComplete?: () => void;
}

const VEHICLE_SYSTEMS = [
  "Engine",
  "Transmission", 
  "Brakes",
  "Tires",
  "Cooling",
  "Electrical",
  "Suspension",
  "Battery",
  "Exhaust",
  "Steering",
];

export function CalibrationWizard({ 
  vehicleId, 
  vehicleName,
  open, 
  onOpenChange,
  onComplete 
}: CalibrationWizardProps) {
  const { toast } = useToast();
  const [step, setStep] = useState(1);
  const [answers, setAnswers] = useState({
    maintenanceQuality: "" as "well" | "poorly" | "average" | "",
    recentOilChange: null as boolean | null,
    majorRepairSystem: null as string | null,
  });

  const totalSteps = 3;
  const progress = (step / totalSteps) * 100;

  const calibrateMutation = useMutation({
    mutationFn: async (data: typeof answers) => {
      return await apiRequest("POST", `/api/vehicles/${vehicleId}/calibrate`, {
        maintenanceQuality: data.maintenanceQuality || "average",
        recentOilChange: data.recentOilChange ?? false,
        majorRepairSystem: data.majorRepairSystem,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/system-health", vehicleId] });
      queryClient.invalidateQueries({ queryKey: ["/api/vehicles", vehicleId, "baseline-health"] });
      toast({
        title: "Calibration Complete",
        description: "Your vehicle health estimates have been updated based on your answers.",
      });
      onOpenChange(false);
      onComplete?.();
      setStep(1);
      setAnswers({
        maintenanceQuality: "",
        recentOilChange: null,
        majorRepairSystem: null,
      });
    },
    onError: () => {
      toast({
        title: "Calibration Failed",
        description: "Unable to apply calibration. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      calibrateMutation.mutate(answers);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSkip = () => {
    onOpenChange(false);
    setStep(1);
  };

  const canProceed = () => {
    switch (step) {
      case 1:
        return answers.maintenanceQuality !== "";
      case 2:
        return answers.recentOilChange !== null;
      case 3:
        return true;
      default:
        return false;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Quick Calibration for {vehicleName}
          </DialogTitle>
          <DialogDescription>
            Help EvoSync understand your vehicle better with 3 quick questions.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <Progress value={progress} className="h-2" />
          
          <div className="text-sm text-muted-foreground text-center">
            Question {step} of {totalSteps}
          </div>

          {step === 1 && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-lg font-medium">
                <Wrench className="h-5 w-5 text-primary" />
                How well has your vehicle been maintained?
              </div>
              <RadioGroup
                value={answers.maintenanceQuality}
                onValueChange={(value) => setAnswers({ ...answers, maintenanceQuality: value as "well" | "poorly" | "average" })}
                className="space-y-3"
              >
                <div className="flex items-center space-x-3 p-3 rounded-lg border hover-elevate cursor-pointer">
                  <RadioGroupItem value="well" id="well" data-testid="radio-well-maintained" />
                  <Label htmlFor="well" className="cursor-pointer flex-1">
                    <span className="font-medium">Well Maintained</span>
                    <p className="text-sm text-muted-foreground">Regular services, proper care</p>
                  </Label>
                </div>
                <div className="flex items-center space-x-3 p-3 rounded-lg border hover-elevate cursor-pointer">
                  <RadioGroupItem value="average" id="average" data-testid="radio-average-maintained" />
                  <Label htmlFor="average" className="cursor-pointer flex-1">
                    <span className="font-medium">Average</span>
                    <p className="text-sm text-muted-foreground">Occasional maintenance when needed</p>
                  </Label>
                </div>
                <div className="flex items-center space-x-3 p-3 rounded-lg border hover-elevate cursor-pointer">
                  <RadioGroupItem value="poorly" id="poorly" data-testid="radio-poorly-maintained" />
                  <Label htmlFor="poorly" className="cursor-pointer flex-1">
                    <span className="font-medium">Needs Improvement</span>
                    <p className="text-sm text-muted-foreground">Overdue on some services</p>
                  </Label>
                </div>
              </RadioGroup>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-lg font-medium">
                <Droplets className="h-5 w-5 text-primary" />
                Oil change in the last 6 months?
              </div>
              <RadioGroup
                value={answers.recentOilChange === null ? "" : answers.recentOilChange ? "yes" : "no"}
                onValueChange={(value) => setAnswers({ ...answers, recentOilChange: value === "yes" })}
                className="space-y-3"
              >
                <div className="flex items-center space-x-3 p-3 rounded-lg border hover-elevate cursor-pointer">
                  <RadioGroupItem value="yes" id="oil-yes" data-testid="radio-oil-yes" />
                  <Label htmlFor="oil-yes" className="cursor-pointer flex-1">
                    <span className="font-medium">Yes</span>
                    <p className="text-sm text-muted-foreground">Oil was changed within 6 months</p>
                  </Label>
                </div>
                <div className="flex items-center space-x-3 p-3 rounded-lg border hover-elevate cursor-pointer">
                  <RadioGroupItem value="no" id="oil-no" data-testid="radio-oil-no" />
                  <Label htmlFor="oil-no" className="cursor-pointer flex-1">
                    <span className="font-medium">No / Not Sure</span>
                    <p className="text-sm text-muted-foreground">It's been a while or unknown</p>
                  </Label>
                </div>
              </RadioGroup>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-lg font-medium">
                <Settings className="h-5 w-5 text-primary" />
                Any major repairs in the last year?
              </div>
              <p className="text-sm text-muted-foreground">
                Select the system that was repaired (or skip if none)
              </p>
              <Select
                value={answers.majorRepairSystem || "none"}
                onValueChange={(value) => setAnswers({ ...answers, majorRepairSystem: value === "none" ? null : value })}
              >
                <SelectTrigger data-testid="select-major-repair">
                  <SelectValue placeholder="Select a system..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No major repairs</SelectItem>
                  {VEHICLE_SYSTEMS.map((system) => (
                    <SelectItem key={system} value={system}>
                      {system}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>

        <div className="flex justify-between pt-4 border-t">
          <div>
            {step > 1 ? (
              <Button variant="ghost" onClick={handleBack} data-testid="button-calibration-back">
                <ChevronLeft className="h-4 w-4 mr-1" />
                Back
              </Button>
            ) : (
              <Button variant="ghost" onClick={handleSkip} data-testid="button-calibration-skip">
                Skip for now
              </Button>
            )}
          </div>
          <Button 
            onClick={handleNext} 
            disabled={!canProceed() || calibrateMutation.isPending}
            data-testid="button-calibration-next"
          >
            {calibrateMutation.isPending ? (
              "Calibrating..."
            ) : step === totalSteps ? (
              <>
                <CheckCircle2 className="h-4 w-4 mr-1" />
                Complete
              </>
            ) : (
              <>
                Next
                <ChevronRight className="h-4 w-4 ml-1" />
              </>
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
