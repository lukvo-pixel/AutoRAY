import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "lucide-react";

export default function MechanicBookingsPage() {
  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-2">
          <Calendar className="h-8 w-8 text-purple-400" />
          <h1 className="text-3xl font-bold">Bookings & Appointments</h1>
        </div>
        <p className="text-muted-foreground mb-6">Manage your service appointments and schedule</p>
        <Card className="p-8 bg-gradient-to-br from-card/80 to-card/40 border-primary/20 backdrop-blur">
          <Badge className="mb-4">Coming Soon</Badge>
          <h2 className="text-2xl font-semibold">Appointment Calendar</h2>
          <p className="text-muted-foreground mt-2">View and manage all customer bookings with drag-and-drop scheduling.</p>
        </Card>
      </div>
    </div>
  );
}
