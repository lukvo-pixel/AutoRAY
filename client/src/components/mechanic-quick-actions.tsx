import { Button } from "@/components/ui/button";
import { FileText, FileCheck, Wrench, MessageCircle, Upload, Settings } from "lucide-react";

interface QuickActionsProps {
  onCreateQuote?: () => void;
  onCreateInvoice?: () => void;
  onAddService?: () => void;
  onCustomerInbox?: () => void;
  onUploadPhotos?: () => void;
  onEditShop?: () => void;
}

export function MechanicQuickActions({
  onCreateQuote,
  onCreateInvoice,
  onAddService,
  onCustomerInbox,
  onUploadPhotos,
  onEditShop,
}: QuickActionsProps) {
  const actions = [
    { icon: FileText, label: "Create Quote", onClick: onCreateQuote },
    { icon: FileCheck, label: "Create Invoice", onClick: onCreateInvoice },
    { icon: Wrench, label: "Add Service", onClick: onAddService },
    { icon: MessageCircle, label: "Customer Inbox", onClick: onCustomerInbox },
    { icon: Upload, label: "Upload Photos", onClick: onUploadPhotos },
    { icon: Settings, label: "Edit Shop", onClick: onEditShop },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mt-6">
      {actions.map((action, idx) => {
        const Icon = action.icon;
        return (
          <Button
            key={idx}
            variant="outline"
            size="sm"
            onClick={action.onClick}
            className="h-auto flex-col py-3 gap-2"
            data-testid={`button-quick-action-${action.label.toLowerCase().replace(" ", "-")}`}
          >
            <Icon className="h-4 w-4" />
            <span className="text-xs text-center">{action.label}</span>
          </Button>
        );
      })}
    </div>
  );
}
