import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { savedViewSchema, type SavedView } from '../schemas/data';
import type { DatasetId } from '../types/datasets';

export type Theme = 'light' | 'dark';
export type Density = 'compact' | 'comfortable';

interface PreferencesState {
  theme: Theme;
  density: Density;
  dataset: DatasetId;
  savedViews: SavedView[];
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  setDensity: (density: Density) => void;
  setDataset: (dataset: DatasetId) => void;
  addView: (view: SavedView) => void;
  renameView: (id: string, name: string) => void;
  deleteView: (id: string) => void;
}

export const usePreferences = create<PreferencesState>()(
  persist(
    (set) => ({
      theme: 'light',
      density: 'comfortable',
      dataset: 'users',
      savedViews: [],
      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set((state) => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
      setDensity: (density) => set({ density }),
      setDataset: (dataset) => set({ dataset }),
      addView: (view) => set((state) => ({ savedViews: [...state.savedViews, view] })),
      renameView: (id, name) =>
        set((state) => ({
          savedViews: state.savedViews.map((view) => (view.id === id ? { ...view, name } : view)),
        })),
      deleteView: (id) =>
        set((state) => ({ savedViews: state.savedViews.filter((view) => view.id !== id) })),
    }),
    {
      name: 'componentlab-preferences',
      storage: createJSONStorage(() => localStorage),
      merge: (persisted, current) => {
        const candidate = persisted as Partial<PreferencesState> | undefined;
        const validViews = Array.isArray(candidate?.savedViews)
          ? candidate.savedViews.flatMap((view) => {
              const result = savedViewSchema.safeParse(view);
              return result.success ? [result.data] : [];
            })
          : [];
        return {
          ...current,
          savedViews: validViews,
          theme: candidate?.theme === 'dark' ? 'dark' : 'light',
          density: candidate?.density === 'compact' ? 'compact' : 'comfortable',
          dataset: candidate?.dataset === 'inventory' ? 'inventory' : 'users',
        };
      },
    },
  ),
);
