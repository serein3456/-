export interface ParsedIntegral {
  variables: string[];
  limits: {
    inner: { lower: string; upper: string };
    middle: { lower: string; upper: string };
    outer: { lower: string; upper: string };
  };
  integrand: string;
  isImplicit: boolean;
  boundaryEquations: string[];
}

export interface TeachingCard {
  type: 'core' | 'supplement';
  title: string;
  text: string;
  formula: string;
  highlight3D: string[];
}

export interface QAItem {
  question: string;
  answer: string;
  timestamp: number;
}

export interface IntegralState {
  rawInput: string;
  parsedIntegral: ParsedIntegral | null;
  appFlow: 'input' | 'teaching';
  currentStep: number;
  totalSteps: number;
  cameraMode: 'highlight' | 'rotate';
  highlightObjects: string[];
  activeProjection: 'xy' | 'yz' | 'xz' | null;
  variableOrder: string[];
  isGenerating: boolean;
  generationError: string | null;
  teachingCards: TeachingCard[];
  qaHistory: QAItem[];
  isOutputBoxVisible: boolean;
  renderQuality: 'high' | 'medium' | 'low';
}
