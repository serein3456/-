import { useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useAppStore } from '../../store/useAppStore';
import TeachingCard from './TeachingCard';
import NavigationButtons from './NavigationButtons';
import RangeAnalysisPanel from './RangeAnalysisPanel';

function getProjectionPlane(innerVariable?: 'x' | 'y' | 'z') {
  if (innerVariable === 'z') return 'xy' as const;
  if (innerVariable === 'x') return 'yz' as const;
  if (innerVariable === 'y') return 'xz' as const;
  return null;
}

function TeachingPanel() {
  const teachingCards = useAppStore((s) => s.teachingCards);
  const currentStep = useAppStore((s) => s.currentStep);
  const setHighlightObjects = useAppStore((s) => s.setHighlightObjects);
  const setActiveProjection = useAppStore((s) => s.setActiveProjection);

  // 步骤切换时，同步 highlight3D 到 store，驱动 3D 场景高亮。
  // 投影法第一张卡片会根据最内层变量自动切换到对应投影平面。
  useEffect(() => {
    if (!teachingCards || teachingCards.length === 0) return;

    const currentCard = teachingCards[currentStep];
    if (!currentCard) return;

    if (currentCard.method === 'projection' && currentStep === 0) {
      const plane = getProjectionPlane(currentCard.meta?.innerVariable);
      setActiveProjection(plane);
      setHighlightObjects(['projection-region']);
      return;
    }

    if (currentCard.highlight3D) {
      setHighlightObjects(currentCard.highlight3D);

      // 根据 highlight3D 自动激活投影面
      const highlights = currentCard.highlight3D;
      if (highlights.includes('xy-plane') || highlights.includes('y-bounds') || highlights.includes('x-bounds')) {
        setActiveProjection('xy');
      } else if (highlights.includes('yz-plane')) {
        setActiveProjection('yz');
      } else if (highlights.includes('xz-plane')) {
        setActiveProjection('xz');
      } else {
        setActiveProjection(null);
      }
    } else {
      setHighlightObjects([]);
      setActiveProjection(null);
    }
  }, [currentStep, teachingCards, setHighlightObjects, setActiveProjection]);

  // 如果没有教学卡片，显示占位
  if (!teachingCards || teachingCards.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-64 text-gray-400">
        <svg className="w-12 h-12 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <p className="text-sm">暂无教学卡片</p>
        <p className="text-xs mt-1">点击上方按钮生成教学步骤</p>
      </div>
    );
  }

  const currentCard = teachingCards[currentStep];

  return (
    <div className="space-y-3">
      {/* 步骤标题 */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-gray-800">
          教学步骤
        </h2>
        <span className="text-sm text-gray-500">
          第 {currentStep + 1} / {teachingCards.length} 步
        </span>
      </div>

      {/* 卡片内容 - 带动画切换 */}
      <div className="relative overflow-hidden min-h-[200px]">
        <AnimatePresence mode="wait">
          {currentCard && (
            <TeachingCard key={currentStep} card={currentCard} />
          )}
        </AnimatePresence>
      </div>

      {/* AI 范围分析 */}
      <RangeAnalysisPanel />

      {/* 导航按钮 */}
      <NavigationButtons />
    </div>
  );
}

export default TeachingPanel;
