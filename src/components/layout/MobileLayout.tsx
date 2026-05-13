import { useState, useCallback } from 'react';
import IntegralInput from '../input/IntegralInput';
import Scene3D from '../viewer3d/Scene3D';
import DragSortArea from '../drag/DragSortArea';
import TeachingPanel from '../teaching/TeachingPanel';
import QuestionInput from '../teaching/QuestionInput';
import OutputBox from '../teaching/OutputBox';
import { useAppStore } from '../../store/useAppStore';
import { buildIntegralContext, askQuestion } from '../../services/llmService';
import type { TeachingCard } from '../../store/types';

const METHOD_CONFIG = {
  projection: {
    title: '投影法',
    cardTitle: '确定投影平面',
    text: '换序时，先确定最内层变量对应方向的投影区域。外层两个变量组成的二重积分，就是在这个投影出来的区域上进行的。',
  },
  section: {
    title: '截面法',
    cardTitle: '截面法',
    text: '这里是截面法教学内容，后续修改。',
  },
} as const;

type MobileTab = 'scene' | 'input' | 'teaching';

function MobileLayout() {
  const parsedIntegral = useAppStore((s) => s.parsedIntegral);
  const appFlow = useAppStore((s) => s.appFlow);
  const setAppFlow = useAppStore((s) => s.setAppFlow);
  const setTeachingCards = useAppStore((s) => s.setTeachingCards);
  const setCurrentStep = useAppStore((s) => s.setCurrentStep);
  const rawInput = useAppStore((s) => s.rawInput);
  const variableOrder = useAppStore((s) => s.variableOrder);
  const qaHistory = useAppStore((s) => s.qaHistory);
  const addQAItem = useAppStore((s) => s.addQAItem);

  const [activeTab, setActiveTab] = useState<MobileTab>('input');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isAsking, setIsAsking] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const getContext = useCallback(() => {
    if (!parsedIntegral) return null;
    return buildIntegralContext({
      rawInput,
      variables: parsedIntegral.variables,
      limits: parsedIntegral.limits,
      boundaryEquations: parsedIntegral.boundaryEquations,
      variableOrder,
    });
  }, [rawInput, parsedIntegral, variableOrder]);

  const handleStartTeaching = async (mode: 'projection' | 'section') => {
    if (!parsedIntegral) return;
    setIsGenerating(true);
    setErrorMsg('');
    try {
      const context = getContext();
      if (!context) return;
      const config = METHOD_CONFIG[mode];
      const cards: TeachingCard[] = [
        {
          type: 'core',
          method: mode,
          title: config.cardTitle,
          text: config.text,
          formula: '',
          highlight3D: [],
          meta: mode === 'projection' ? { innerVariable: variableOrder[0] as 'x' | 'y' | 'z' } : undefined,
        },
      ];
      setTeachingCards(cards);
      setCurrentStep(0);
      setAppFlow('teaching');
      setActiveTab('teaching');
    } catch (error: any) {
      setErrorMsg(error.message || '生成失败，请重试');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAskQuestion = async (question: string) => {
    const context = getContext();
    if (!context) return;
    setIsAsking(true);
    try {
      const answer = await askQuestion(question, context);
      addQAItem({ question, answer, timestamp: Date.now() });
    } catch {
      addQAItem({ question, answer: '抱歉，AI 回答生成失败，请稍后重试。', timestamp: Date.now() });
    } finally {
      setIsAsking(false);
    }
  };

  // Tab 配置
  const tabs: { key: MobileTab; label: string; icon: React.ReactNode }[] = [
    {
      key: 'scene',
      label: '3D 场景',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" />
        </svg>
      ),
    },
    {
      key: 'input',
      label: '输入',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
      ),
    },
    {
      key: 'teaching',
      label: '教学',
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      ),
    },
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-48px)]">
      {/* 主内容区 */}
      <div className="flex-1 overflow-hidden">
        {/* 3D 场景 */}
        {activeTab === 'scene' && (
          <div className="w-full h-full">
            {parsedIntegral ? (
              <Scene3D />
            ) : (
              <div className="flex flex-col items-center justify-center h-full bg-gray-50 text-gray-400 gap-2">
                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" />
                </svg>
                <p className="text-sm">请先输入积分表达式</p>
              </div>
            )}
          </div>
        )}

        {/* 输入面板 */}
        {activeTab === 'input' && (
          <div className="w-full h-full p-4 overflow-y-auto">
            {appFlow === 'input' ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    请输入原始积分表达式：
                  </label>
                  <IntegralInput />
                </div>

                {parsedIntegral && <DragSortArea />}

                {parsedIntegral && (
                  <div className="space-y-2">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={() => handleStartTeaching('projection')}
                        disabled={isGenerating}
                        className="
                          w-full py-3 rounded-lg font-medium text-white
                          bg-gradient-to-r from-blue-500 to-blue-600
                          hover:from-blue-600 hover:to-blue-700
                          disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed
                          shadow-md hover:shadow-lg
                          transition-all duration-200
                          flex items-center justify-center gap-2
                        "
                      >
                        {isGenerating ? '生成中...' : '投影法'}
                      </button>
                      <button
                        onClick={() => handleStartTeaching('section')}
                        disabled={isGenerating}
                        className="
                          w-full py-3 rounded-lg font-medium text-white
                          bg-gradient-to-r from-emerald-500 to-emerald-600
                          hover:from-emerald-600 hover:to-emerald-700
                          disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed
                          shadow-md hover:shadow-lg
                          transition-all duration-200
                          flex items-center justify-center gap-2
                        "
                      >
                        {isGenerating ? '生成中...' : '截面法'}
                      </button>
                    </div>
                    {errorMsg && <p className="text-sm text-red-500 text-center">{errorMsg}</p>}
                  </div>
                )}

                {!parsedIntegral && (
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
                    <p className="text-xs text-blue-600 font-medium mb-2">示例表达式：</p>
                    <div className="space-y-1.5">
                      {[
                        '\\int_{0}^{1}dx\\int_{0}^{x}dy\\int_{0}^{y}dz',
                        '\\int_{0}^{1}\\int_{0}^{x}\\int_{0}^{y} f(x,y,z) dz dy dx',
                      ].map((example, i) => (
                        <button
                          key={i}
                          onClick={() => useAppStore.getState().setRawInput(example)}
                          className="block w-full text-left text-xs font-mono text-blue-500 hover:text-blue-700 hover:bg-blue-100 px-2 py-1 rounded transition-colors"
                        >
                          {example}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* 教学模式下输入面板显示重置按钮 */
              <div className="flex flex-col items-center justify-center h-full gap-3">
                <p className="text-sm text-gray-500">当前正在教学流程中</p>
                <button
                  onClick={() => { useAppStore.getState().resetToInput(); setActiveTab('input'); }}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm hover:bg-gray-200 transition-colors"
                >
                  重新开始
                </button>
              </div>
            )}
          </div>
        )}

        {/* 教学面板 */}
        {activeTab === 'teaching' && (
          <div className="w-full h-full p-4 overflow-y-auto">
            {appFlow === 'teaching' ? (
              <div className="space-y-4">
                <TeachingPanel />
                <div className="space-y-3 pt-3 border-t border-gray-100">
                  <OutputBox qaHistory={qaHistory} isLoading={isAsking} />
                  <QuestionInput onSubmit={handleAskQuestion} isLoading={isAsking} />
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-2">
                <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
                <p className="text-sm">请先点击上方的教学按钮</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 底部 Tab 栏 */}
      <div className="flex-shrink-0 border-t border-gray-200 bg-white">
        <div className="flex">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`
                flex-1 flex flex-col items-center gap-0.5 py-2 transition-colors duration-200
                ${activeTab === tab.key
                  ? 'text-blue-500'
                  : 'text-gray-400 hover:text-gray-600'
                }
              `}
            >
              {tab.icon}
              <span className="text-[10px] font-medium">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default MobileLayout;
