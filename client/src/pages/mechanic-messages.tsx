import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MessageCircle } from "lucide-react";

export default function MechanicMessagesPage() {
  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-2">
          <MessageCircle className="h-8 w-8 text-cyan-400" />
          <h1 className="text-3xl font-bold">Messages / Customer Chat</h1>
        </div>
        <p className="text-muted-foreground mb-6">Real-time communication with customers</p>
        <Card className="p-8 bg-gradient-to-br from-card/80 to-card/40 border-primary/20 backdrop-blur">
          <Badge className="mb-4">Coming Soon</Badge>
          <h2 className="text-2xl font-semibold">iMessage-style Chat Interface</h2>
          <p className="text-muted-foreground mt-2">Send and receive messages from customers with file attachment support.</p>
        </Card>
      </div>
    </div>
  );
}
