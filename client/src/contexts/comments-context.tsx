import { createContext, useContext, useState, ReactNode } from 'react';

interface CommentsContextType {
  commentsDrawerOpen: boolean;
  setCommentsDrawerOpen: (open: boolean) => void;
}

const CommentsContext = createContext<CommentsContextType | undefined>(undefined);

export function CommentsProvider({ children }: { children: ReactNode }) {
  const [commentsDrawerOpen, setCommentsDrawerOpen] = useState(false);

  return (
    <CommentsContext.Provider value={{ commentsDrawerOpen, setCommentsDrawerOpen }}>
      {children}
    </CommentsContext.Provider>
  );
}

export function useCommentsContext() {
  const context = useContext(CommentsContext);
  if (!context) {
    throw new Error('useCommentsContext must be used within CommentsProvider');
  }
  return context;
}
