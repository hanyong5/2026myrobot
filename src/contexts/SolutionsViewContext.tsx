"use client";

import { createContext, useContext, useState, useCallback } from "react";

export type ViewMode = "2d" | "3d";

interface SolutionsViewContextValue {
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
}

const SolutionsViewContext = createContext<SolutionsViewContextValue | null>(null);

export function SolutionsViewProvider({ children }: { children: React.ReactNode }) {
  const [viewMode, setViewModeState] = useState<ViewMode>("2d");
  const setViewMode = useCallback((mode: ViewMode) => setViewModeState(mode), []);

  return (
    <SolutionsViewContext.Provider value={{ viewMode, setViewMode }}>
      {children}
    </SolutionsViewContext.Provider>
  );
}

export function useSolutionsView() {
  const ctx = useContext(SolutionsViewContext);
  if (!ctx) throw new Error("useSolutionsView must be used within SolutionsViewProvider");
  return ctx;
}
