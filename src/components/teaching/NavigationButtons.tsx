import { useAppStore } from '../../store/useAppStore';
import ProgressIndicator from './ProgressIndicator';

function NavigationButtons() {
  const currentStep = useAppStore((s) => s.currentStep);
  const teachingCards = useAppStore((s) => s.teachingCards);
  const setCurrentStep = useAppStore((s) => s.setCurrentStep);

  const totalSteps = teachingCards.length;
  const isLastStep = currentStep === totalSteps - 1;

  return (
    <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
      {/* 上一步按钮 */}
      <button
        disabled={currentStep === 0}
        onClick={() => setCurrentStep(currentStep - 1)}
        className={`
          px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
          flex items-center gap-1.5
          ${currentStep === 0
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200 active:bg-gray-300'
          }
        `}
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
        上一步
      </button>

      {/* 进度指示器 */}
      <ProgressIndicator current={currentStep} total={totalSteps} />

      {/* 下一步/完成按钮 */}
      <button
        disabled={isLastStep}
        onClick={() => setCurrentStep(currentStep + 1)}
        className={`
          px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200
          flex items-center gap-1.5
          ${isLastStep
            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
            : 'bg-blue-500 text-white hover:bg-blue-600 active:bg-blue-700 shadow-sm'
          }
        `}
      >
        {isLastStep ? '完成' : '下一步'}
        {!isLastStep && (
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        )}
      </button>
    </div>
  );
}

export default NavigationButtons;
