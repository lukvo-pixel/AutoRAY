import { useRoute } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";

export default function MechanicEditListing() {
  const [match, params] = useRoute("/mechanic/edit/:id");
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const { data, isLoading } = useQuery({
    queryKey: ["/api/mechanics", params?.id],
    enabled: !!params?.id,
  });

  const mechanic = data?.mechanic;

  const mutation = useMutation({
    mutationFn: async (formData: any) => {
      const response: any = await apiRequest("PUT", `/api/mechanics/${params?.id}`, formData);
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Listing updated successfully" });
      navigate("/mechanic");
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error.message || "Failed to update listing", variant: "destructive" });
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  if (!mechanic) {
    return (
      <div className="p-6 max-w-4xl mx-auto">
        <Card className="p-12 text-center space-y-4">
          <h2 className="text-2xl font-bold">Listing not found</h2>
          <Button onClick={() => navigate("/mechanic")}>Back to Dashboard</Button>
        </Card>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      businessName: formData.get("businessName"),
      phone: formData.get("phone"),
      address: formData.get("address"),
      website: formData.get("website"),
      yearsInBusiness: parseInt(formData.get("yearsInBusiness") as string) || 0,
    };
    mutation.mutate(data);
  };

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" onClick={() => navigate("/mechanic")} data-testid="button-back">
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-3xl font-bold">Edit Listing</h1>
      </div>

      <Card className="p-6">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-semibold mb-2 block">Business Name</label>
            <Input
              name="businessName"
              defaultValue={mechanic.businessName}
              required
              data-testid="input-business-name"
            />
          </div>

          <div>
            <label className="text-sm font-semibold mb-2 block">Phone</label>
            <Input name="phone" defaultValue={mechanic.phone || ""} type="tel" data-testid="input-phone" />
          </div>

          <div>
            <label className="text-sm font-semibold mb-2 block">Address</label>
            <Input name="address" defaultValue={mechanic.address} required data-testid="input-address" />
          </div>

          <div>
            <label className="text-sm font-semibold mb-2 block">Website</label>
            <Input name="website" defaultValue={mechanic.website || ""} type="url" data-testid="input-website" />
          </div>

          <div>
            <label className="text-sm font-semibold mb-2 block">Years in Business</label>
            <Input
              name="yearsInBusiness"
              type="number"
              defaultValue={mechanic.yearsInBusiness || 0}
              data-testid="input-years"
            />
          </div>

          <Button type="submit" disabled={mutation.isPending} className="w-full" data-testid="button-save">
            {mutation.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
