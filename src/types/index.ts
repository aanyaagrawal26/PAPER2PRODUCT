export interface ResearchPaper {
  id: string;
  title: string;
  authors: string[];
  year: number;
  abstract: string;
  domain: string;
  problemStatement: string;
  methodology: string;
  contributions: string[];
  limitations: string[];
  algorithms: Algorithm[];
  datasets: Dataset[];
  metrics: Metric[];
  rawText: string;
  fileName: string;
  uploadedAt: string;
  status: 'processing' | 'ready' | 'error';
}

export interface Algorithm {
  id: string;
  name: string;
  description: string;
  complexity: string;
  pseudocode: string[];
  paperId: string;
}

export interface Dataset {
  id: string;
  name: string;
  description: string;
  size: string;
  paperId: string;
}

export interface Metric {
  id: string;
  name: string;
  value: string;
  unit: string;
  paperId: string;
  reproducedValue?: string;
  isDemo: boolean;
}

export interface ImplementationPlan {
  id: string;
  paperId: string;
  title: string;
  steps: ImplementationStep[];
  dependencies: string[];
  createdAt: string;
}

export interface ImplementationStep {
  id: string;
  order: number;
  title: string;
  description: string;
  completed: boolean;
  codeSnippet?: string;
}

export interface Experiment {
  id: string;
  paperId: string;
  name: string;
  config: ExperimentConfig;
  reportedMetrics: Metric[];
  reproducedMetrics: Metric[];
  status: 'pending' | 'running' | 'completed' | 'failed';
  logs: string[];
  createdAt: string;
}

export interface ExperimentConfig {
  seed: number;
  datasetVersion: string;
  environment: string;
  epochs?: number;
  learningRate?: number;
  batchSize?: number;
}

export interface GraphNode {
  id: string;
  type: 'paper' | 'algorithm' | 'dataset' | 'metric' | 'implementation' | 'experiment';
  label: string;
  data: ResearchPaper | Algorithm | Dataset | Metric | ImplementationPlan | Experiment;
}

export interface GraphEdge {
  source: string;
  target: string;
  relationship: string;
}

export interface ResearchReport {
  id: string;
  paperId: string;
  title: string;
  generatedAt: string;
  paper: ResearchPaper;
  implementationPlan?: ImplementationPlan;
  experiments: Experiment[];
}
