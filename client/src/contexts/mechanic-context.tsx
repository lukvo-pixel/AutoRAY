import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export interface MechanicContextType {
  hasShop: boolean;
  isLoading: boolean;
  shop: any | null;
  refreshMechanicState: () => Promise<void>;
}

const MechanicContext = createContext<MechanicContextType | undefined>(undefined);

export function MechanicProvider({ children }: { children: ReactNode }) {
  const [hasShop, setHasShop] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [shop, setShop] = useState<any | null>(null);

  // Function to fetch the user's mechanic shop
  const getUserMechanicShop = async (): Promise<boolean> => {
    try {
      const response = await fetch("/api/mechanic/my-listing");
      if (!response.ok) {
        setHasShop(false);
        setShop(null);
        return false;
      }
      const data = await response.json();
      const shopExists = !!data.mechanic;
      setHasShop(shopExists);
      setShop(data.mechanic || null);
      return shopExists;
    } catch (error) {
      console.error("Error fetching mechanic shop:", error);
      setHasShop(false);
      setShop(null);
      return false;
    }
  };

  // Public refresh function
  const refreshMechanicState = async () => {
    setIsLoading(true);
    await getUserMechanicShop();
    setIsLoading(false);
  };

  // Fetch on mount (no caching)
  useEffect(() => {
    refreshMechanicState();
  }, []);

  return (
    <MechanicContext.Provider
      value={{
        hasShop,
        isLoading,
        shop,
        refreshMechanicState,
      }}
    >
      {children}
    </MechanicContext.Provider>
  );
}

export function useMechanicContext() {
  const context = useContext(MechanicContext);
  if (!context) {
    throw new Error("useMechanicContext must be used within MechanicProvider");
  }
  return context;
}

export { MechanicContext };
