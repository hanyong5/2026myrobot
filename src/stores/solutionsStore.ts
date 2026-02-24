import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { FurnitureItem } from "@/components/solutions/types";
import { SAMPLE_JSON } from "@/components/solutions/types";

interface SolutionsState {
  furniture: FurnitureItem[];
  sourceJson: string;
  appliedJson: string;
  selectedFurnitureId: string | null;
  dimInput: { 가로: number; 세로: number };

  setFurniture: (furniture: FurnitureItem[] | ((prev: FurnitureItem[]) => FurnitureItem[])) => void;
  setSourceJson: (json: string) => void;
  setAppliedJson: (json: string) => void;
  setSelectedFurnitureId: (id: string | null) => void;
  setDimInput: (dim: { 가로: number; 세로: number } | ((prev: { 가로: number; 세로: number }) => { 가로: number; 세로: number })) => void;

  addFurniture: (item: FurnitureItem) => void;
  updateFurniturePosition: (id: string, x: number, y: number) => void;
  updateFurnitureRotation: (id: string, rotation: number) => void;
  deleteFurniture: (id: string) => void;
}

const DEFAULT_DIM = { 가로: 10000, 세로: 6000 };

export const useSolutionsStore = create<SolutionsState>()(
  persist(
    (set) => ({
      furniture: [],
      sourceJson: SAMPLE_JSON,
      appliedJson: SAMPLE_JSON,
      selectedFurnitureId: null,
      dimInput: DEFAULT_DIM,

      setFurniture: (furniture) =>
        set((s) => ({
          furniture: typeof furniture === "function" ? furniture(s.furniture) : furniture,
        })),

      setSourceJson: (json) => set({ sourceJson: json }),
      setAppliedJson: (json) => set({ appliedJson: json }),
      setSelectedFurnitureId: (id) => set({ selectedFurnitureId: id }),
      setDimInput: (dim) =>
        set((s) => ({
          dimInput: typeof dim === "function" ? dim(s.dimInput) : dim,
        })),

      addFurniture: (item) =>
        set((s) => ({ furniture: [...s.furniture, item] })),

      updateFurniturePosition: (id, x, y) =>
        set((s) => ({
          furniture: s.furniture.map((f) => (f.id === id ? { ...f, x, y } : f)),
        })),

      updateFurnitureRotation: (id, rotation) =>
        set((s) => ({
          furniture: s.furniture.map((f) => (f.id === id ? { ...f, rotation } : f)),
        })),

      deleteFurniture: (id) =>
        set((s) => ({
          furniture: s.furniture.filter((f) => f.id !== id),
          selectedFurnitureId: s.selectedFurnitureId === id ? null : s.selectedFurnitureId,
        })),
    }),
    {
      name: "solutions-floor-plan",
      partialize: (state) => ({
        furniture: state.furniture,
        sourceJson: state.sourceJson,
        appliedJson: state.appliedJson,
        dimInput: state.dimInput,
      }),
    }
  )
);
