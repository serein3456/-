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
  // method 用来区分这张卡片属于“投影法”还是“截面法”，方便后续分别维护两套内容。
  method: 'projection' | 'section';
  title: string;
  hiddenTitle?: boolean;
  text: string;
  formula: string;
  highlight3D: string[];
  meta?: {
    innerVariable?: 'x' | 'y' | 'z';
    step?: number;
    lowerBound?: string;
    upperBound?: string;
    formula?: string;
    lineAxis?: 'x' | 'y' | 'z';
  };
}

export interface IntegralRange {
  axis: 'x' | 'y' | 'z';
  variable: 'x' | 'y' | 'z';
  orderPosition: 'inner' | 'middle' | 'outer';
  fixedVariables?: ('x' | 'y' | 'z')[];
  lineDirection?: string;
  entrySurface?: string;
  exitSurface?: string;
  lower: string;
  upper: string;
  explanation: string;
}

export interface IntegralMethodResult {
  summary: string;
  ranges: IntegralRange[];
  missingVariables?: ('x' | 'y' | 'z')[];
}

export interface IntegralRangeAnalysisResult {
  projectionMethod: IntegralMethodResult;
  sectionMethod: IntegralMethodResult;
  warnings: string[];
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
  sectionMode: 'none' | 'projection' | 'section';
  sliceValue: number;
  sliceRange: { min: number; max: number };
  isGenerating: boolean;
  generationError: string | null;
  teachingCards: TeachingCard[];
  qaHistory: QAItem[];
  isOutputBoxVisible: boolean;
  renderQuality: 'high' | 'medium' | 'low';
}
