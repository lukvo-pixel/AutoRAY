import { Car } from "lucide-react";

interface CarSaleTabProps {
  onClick: () => void;
}

export function CarSaleTab({ onClick }: CarSaleTabProps) {
  return (
    <button
      onClick={onClick}
      className="absolute left-0 top-1/2 -translate-y-1/2 rounded-r-lg cursor-pointer transition-all duration-300 z-40 hover:shadow-[0_0_20px_rgba(0,229,255,0.8)]"
      style={{
        width: "42px",
        height: "42px",
        backdropFilter: "blur(14px)",
        background: "rgba(255,255,255,0.10)",
        border: "1px solid rgba(255,255,255,0.15)",
      }}
      data-testid="button-car-info-tab"
    >
      <Car className="h-5 w-5 text-white mx-auto" />
    </button>
  );
}
