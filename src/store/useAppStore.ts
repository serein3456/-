import { create } from 'zustand';
import type { ParsedIntegral, TeachingCard, QAItem } from './types';

interface AppStore {
  // State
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

  // Actions
  setRawInput: (input: string) => void;
  setParsedIntegral: (integral: ParsedIntegral | null) => void;
  setAppFlow: (flow: 'input' | 'teaching') => void;
  setCurrentStep: (step: number) => void;
  setCameraMode: (mode: 'highlight' | 'rotate') => void;
  setHighlightObjects: (objects: string[]) => void;
  setActiveProjection: (proj: 'xy' | 'yz' | 'xz' | null) => void;
  setVariableOrder: (order: string[]) => void;
  setSectionMode: (mode: 'none' | 'projection' | 'section') => void;
  setSliceValue: (value: number) => void;
  setSliceRange: (range: { min: number; max: number }) => void;
  setIsGenerating: (loading: boolean) => void;
  setGenerationError: (error: string | null) => void;
  setTeachingCards: (cards: TeachingCard[]) => void;
  addQAItem: (item: QAItem) => void;
  setIsOutputBoxVisible: (visible: boolean) => void;
  setRenderQuality: (quality: 'high' | 'medium' | 'low') => void;
  resetToInput: () => void;
}

export const useAppStore = create<AppStore>((set) => ({
  rawInput: '',
  parsedIntegral: null,
  appFlow: 'input',
  currentStep: 0,
  totalSteps: 5,
  cameraMode: 'highlight',
  highlightObjects: [],
  activeProjection: null,
  variableOrder: [],
  sectionMode: 'none',
  sliceValue: 0,
  sliceRange: { min: 0, max: 1 },
  isGenerating: false,
  generationError: null,
  teachingCards: [],
  qaHistory: [],
  isOutputBoxVisible: false,
  renderQuality: 'high',

  setRawInput: (input) => set({ rawInput: input }),
  setParsedIntegral: (integral) => set({ parsedIntegral: integral }),
  setAppFlow: (flow) => set({ appFlow: flow }),
  setCurrentStep: (step) => set({ currentStep: step }),
  setCameraMode: (mode) => set({ cameraMode: mode }),
  setHighlightObjects: (objects) => set({ highlightObjects: objects }),
  setActiveProjection: (proj) => set({ activeProjection: proj }),
  setVariableOrder: (order) => set({ variableOrder: order }),
  setSectionMode: (mode) => set({ sectionMode: mode }),
  setSliceValue: (value) => set({ sliceValue: value }),
  setSliceRange: (range) => set({ sliceRange: range }),
  setIsGenerating: (loading) => set({ isGenerating: loading }),
  setGenerationError: (error) => set({ generationError: error }),
  setTeachingCards: (cards) => set({ teachingCards: cards }),
  addQAItem: (item) => set((state) => ({
    qaHistory: [...state.qaHistory, item],
    isOutputBoxVisible: true,
  })),
  setIsOutputBoxVisible: (visible) => set({ isOutputBoxVisible: visible }),
  setRenderQuality: (quality) => set({ renderQuality: quality }),
  resetToInput: () => set({
    rawInput: '',
    parsedIntegral: null,
    appFlow: 'input',
    currentStep: 0,
    variableOrder: [],
    teachingCards: [],
    qaHistory: [],
    isOutputBoxVisible: false,
    highlightObjects: [],
    activeProjection: null,
    sectionMode: 'none',
    sliceValue: 0,
    sliceRange: { min: 0, max: 1 },
  }),
}));
