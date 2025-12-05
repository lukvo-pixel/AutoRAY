import { useQuery } from "@tanstack/react-query";
import { CarSaleTab } from "@/components/car-sale-tab";
import { CarSalePanel } from "@/components/car-sale-panel";
import type { CarListing } from "@shared/schema";
import { useEffect } from "react";

interface CarSalePanelWithDataProps {
  vizoId: string;
  userId: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  carListingsByVizo: Map<string, CarListing | null>;
  setCarListingsByVizo: (fn: (prev: Map<string, CarListing | null>) => Map<string, CarListing | null>) => void;
}

export function CarSalePanelWithData({
  vizoId,
  userId,
  isOpen,
  onOpenChange,
  carListingsByVizo,
  setCarListingsByVizo,
}: CarSalePanelWithDataProps) {
  const { data: carListings = [] } = useQuery<CarListing[]>({
    queryKey: ["/api/cars", userId],
    queryFn: async () => {
      const response = await fetch(`/api/cars?ownerId=${userId}`);
      if (!response.ok) return [];
      return response.json();
    },
    staleTime: 30000,
  });

  // Cache the first listing for this vizo
  useEffect(() => {
    if (carListings.length > 0 && !carListingsByVizo.has(vizoId)) {
      setCarListingsByVizo((prev) => {
        const newMap = new Map(prev);
        newMap.set(vizoId, carListings[0]);
        return newMap;
      });
    }
  }, [carListings, vizoId, carListingsByVizo, setCarListingsByVizo]);

  const currentCarListing = carListingsByVizo.get(vizoId) ?? carListings[0] ?? null;

  return (
    <>
      <CarSaleTab onClick={() => onOpenChange(true)} />
      <CarSalePanel
        carListing={currentCarListing}
        isOpen={isOpen}
        onClose={() => onOpenChange(false)}
      />
    </>
  );
}
