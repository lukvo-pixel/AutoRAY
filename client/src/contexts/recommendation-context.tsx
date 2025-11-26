import { createContext, useContext, useState, ReactNode } from 'react';

interface RecommendationContextType {
  recommendationPanelOpen: boolean;
  setRecommendationPanelOpen: (open: boolean) => void;
}

const RecommendationContext = createContext<RecommendationContextType | undefined>(undefined);

export function RecommendationProvider({ children }: { children: ReactNode }) {
  const [recommendationPanelOpen, setRecommendationPanelOpen] = useState(false);

  return (
    <RecommendationContext.Provider value={{ recommendationPanelOpen, setRecommendationPanelOpen }}>
      {children}
    </RecommendationContext.Provider>
  );
}

export function useRecommendationContext() {
  const context = useContext(RecommendationContext);
  if (!context) {
    throw new Error('useRecommendationContext must be used within RecommendationProvider');
  }
  return context;
}
