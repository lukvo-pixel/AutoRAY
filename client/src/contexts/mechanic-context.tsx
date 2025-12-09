import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useLocation } from "wouter";

export type ActiveRole = "customer" | "mechanic";

export interface MechanicContextType {
  hasShop: boolean;
  isLoading: boolean;
  shop: any | null;
  refreshMechanicState: () => Promise<void>;
  activeRole: ActiveRole;
  setActiveRole: (role: ActiveRole) => void;
  customerId: string | null;
  mechanicId: string | null;
}

const MechanicContext = createContext<MechanicContextType | undefined>(undefined);

export function MechanicProvider({ children }: { children: ReactNode }) {
  const [hasShop, setHasShop] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [shop, setShop] = useState<any | null>(null);
  const [activeRole, setActiveRole] = useState<ActiveRole>("customer");
  const [customerId, setCustomerId] = useState<string | null>(null);
  const [mechanicId, setMechanicId] = useState<string | null>(null);
  const [location] = useLocation();

  const getUserMechanicShop = async (): Promise<boolean> => {
    try {
      const response = await fetch("/api/mechanic/my-listing");
      if (!response.ok) {
        setHasShop(false);
        setShop(null);
        setMechanicId(null);
        return false;
      }
      const data = await response.json();
      const shopExists = !!data.mechanic;
      setHasShop(shopExists);
      setShop(data.mechanic || null);
      if (data.mechanic?.id) {
        setMechanicId(data.mechanic.id);
      }
      return shopExists;
    } catch (error) {
      console.error("Error fetching mechanic shop:", error);
      setHasShop(false);
      setShop(null);
      setMechanicId(null);
      return false;
    }
  };

  const fetchUserId = async () => {
    try {
      const response = await fetch("/api/auth/user");
      if (response.ok) {
        const user = await response.json();
        if (user?.id) {
          setCustomerId(user.id);
        }
      }
    } catch (error) {
      console.error("Error fetching user:", error);
    }
  };

  const refreshMechanicState = async () => {
    setIsLoading(true);
    await Promise.all([getUserMechanicShop(), fetchUserId()]);
    setIsLoading(false);
  };

  useEffect(() => {
    refreshMechanicState();
  }, []);

  useEffect(() => {
    // Don't auto-detect role on /messages pages - let chat page handle it
    if (location?.startsWith("/messages")) return;
    
    const mechanicPaths = [
      "/mechanic",
      "/mechanics/dashboard",
      "/mechanics/leads",
      "/mechanics/subscription",
    ];
    
    const isMechanicPath = mechanicPaths.some(path => 
      location === path || location.startsWith(path + "/")
    ) || location.startsWith("/mechanic/");
    
    if (isMechanicPath && hasShop) {
      setActiveRole("mechanic");
    } else {
      setActiveRole("customer");
    }
  }, [location, hasShop]);

  return (
    <MechanicContext.Provider
      value={{
        hasShop,
        isLoading,
        shop,
        refreshMechanicState,
        activeRole,
        setActiveRole,
        customerId,
        mechanicId,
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
