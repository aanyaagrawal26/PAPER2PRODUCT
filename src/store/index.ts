import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  ResearchPaper,
  ImplementationPlan,
  ImplementationStep,
  Experiment,
} from '@/types';
import { samplePaper } from '@/data/samplePaper';

// ─── Default experiment for the sample paper ──────────────────────────────────

const SAMPLE_EXPERIMENT_ID = 'exp-sample-resnet-2016';

const sampleExperiment: Experiment = {
  id: SAMPLE_EXPERIMENT_ID,
  paperId: samplePaper.id,
  name: 'ResNet-50 Reproduction Run — ImageNet',
  status: 'completed',
  config: {
    seed: 42,
    datasetVersion: 'ImageNet-2012',
    environment: 'PyTorch 2.0 / CUDA 11.8',
    epochs: 90,
    learningRate: 0.1,
    batchSize: 256,
  },
  reportedMetrics: [
    {
      id: 'rm-top1',
      name: 'Top-1 Accuracy',
      value: '75.3',
      unit: '%',
      paperId: samplePaper.id,
      isDemo: false,
    },
    {
      id: 'rm-top5',
      name: 'Top-5 Accuracy',
      value: '92.2',
      unit: '%',
      paperId: samplePaper.id,
      isDemo: false,
    },
    {
      id: 'rm-error',
      name: 'Top-5 Error Rate',
      value: '3.57',
      unit: '%',
      paperId: samplePaper.id,
      isDemo: false,
    },
  ],
  reproducedMetrics: [
    {
      id: 'repr-top1',
      name: 'Top-1 Accuracy',
      value: '74.9',
      unit: '%',
      paperId: samplePaper.id,
      reproducedValue: '74.9',
      isDemo: true,
    },
    {
      id: 'repr-top5',
      name: 'Top-5 Accuracy',
      value: '91.8',
      unit: '%',
      paperId: samplePaper.id,
      reproducedValue: '91.8',
      isDemo: true,
    },
    {
      id: 'repr-error',
      name: 'Top-5 Error Rate',
      value: '4.10',
      unit: '%',
      paperId: samplePaper.id,
      reproducedValue: '4.10',
      isDemo: true,
    },
  ],
  logs: [
    '[2024-01-15 10:00:01] Initialising ResNet-50 with seed=42',
    '[2024-01-15 10:00:03] Loading ImageNet-2012 training split (1.28M images)',
    '[2024-01-15 10:02:15] Epoch 1/90 — loss: 6.9123, top-1: 0.1%, top-5: 0.5%',
    '[2024-01-15 10:04:30] Epoch 2/90 — loss: 5.4871, top-1: 3.2%, top-5: 8.9%',
    '[2024-01-15 10:06:45] Checkpoint saved at epoch 2. Estimated 88 epochs remaining.',
  ],
  createdAt: new Date('2024-01-15T10:00:00Z').toISOString(),
};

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
  updateExperiment: (id: string, updates: Partial<Experiment>) => void;
  selectPaper: (id: string | null) => void;
}

type Store = StoreState & StoreActions;

const initialState: StoreState = {
  papers: [samplePaper],
  implementationPlans: [],
  experiments: [sampleExperiment],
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

      updateExperiment: (id, updates) =>
        set((state) => ({
          experiments: state.experiments.map((e) =>
            e.id === id ? { ...e, ...updates } : e
          ),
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
