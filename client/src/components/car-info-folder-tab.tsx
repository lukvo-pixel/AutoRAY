import { useQuery } from "@tanstack/react-query";
import type { CarListing } from "@shared/schema";

interface CarInfoFolderTabProps {
  userId: string;
}

export function CarInfoFolderTab({ userId }: CarInfoFolderTabProps) {
  const { data: carListings = [] } = useQuery<CarListing[]>({
    queryKey: ["/api/cars", userId],
    queryFn: async () => {
      const response = await fetch(`/api/cars?ownerId=${userId}`);
      if (!response.ok) return [];
      return response.json();
    },
    staleTime: 30000,
  });

  const carListing = carListings.length > 0 ? carListings[0] : null;

  const getTabText = () => {
    if (carListing) {
      // Show "For Sale" if car exists
      return "For Sale";
    }
    return "Not Listed";
  };

  return (
    <div className="car-info-tab">
      {getTabText()}
    </div>
  );
}
