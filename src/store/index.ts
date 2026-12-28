import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  ResearchPaper,
  ImplementationPlan,
  ImplementationStep,
  Experiment,
} from '@/types';
import { samplePaper } from '@/data/samplePaper';

interface StoreState {
  papers: ResearchPaper[];
  implementationPlans: ImplementationPlan[];
  experiments: Experiment[];
  selectedPaperId: string | null;
}

interface StoreActions {
  addPaper: (paper: ResearchPaper) => void;
  updatePaper: (id: string, updates: Partial<ResearchPaper>) => void;
  removePaper: (id: string) => void;
  addImplementationPlan: (plan: ImplementationPlan) => void;
  updateImplementationStep: (
    planId: string,
    stepId: string,
    updates: Partial<ImplementationStep>
  ) => void;
  addExperiment: (experiment: Experiment) => void;
  selectPaper: (id: string | null) => void;
}

type Store = StoreState & StoreActions;

const initialState: StoreState = {
  papers: [samplePaper],
  implementationPlans: [],
  experiments: [],
  selectedPaperId: samplePaper.id,
};

export const useStore = create<Store>()(
  persist(
    (set) => ({
      ...initialState,

      addPaper: (paper) =>
        set((state) => ({ papers: [...state.papers, paper] })),

      updatePaper: (id, updates) =>
        set((state) => ({
          papers: state.papers.map((p) =>
            p.id === id ? { ...p, ...updates } : p
          ),
        })),

      removePaper: (id) =>
        set((state) => ({
          papers: state.papers.filter((p) => p.id !== id),
          selectedPaperId:
            state.selectedPaperId === id ? null : state.selectedPaperId,
        })),

      addImplementationPlan: (plan) =>
        set((state) => ({
          implementationPlans: [...state.implementationPlans, plan],
        })),

      updateImplementationStep: (planId, stepId, updates) =>
        set((state) => ({
          implementationPlans: state.implementationPlans.map((plan) =>
            plan.id === planId
              ? {
                  ...plan,
                  steps: plan.steps.map((step) =>
                    step.id === stepId ? { ...step, ...updates } : step
                  ),
                }
              : plan
          ),
        })),

      addExperiment: (experiment) =>
        set((state) => ({
          experiments: [...state.experiments, experiment],
        })),

      selectPaper: (id) => set({ selectedPaperId: id }),
    }),
    {
      name: 'paper2product-store',
      // Only persist user-added data; sample paper is always available from fixture
      partialize: (state) => ({
        papers: state.papers,
        implementationPlans: state.implementationPlans,
        experiments: state.experiments,
        selectedPaperId: state.selectedPaperId,
      }),
    }
  )
);
