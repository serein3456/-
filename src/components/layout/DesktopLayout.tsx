import { useState, useCallback } from 'react';
import IntegralInput from '../input/IntegralInput';
import Scene3D from '../viewer3d/Scene3D';
import DragSortArea from '../drag/DragSortArea';
import TeachingPanel from '../teaching/TeachingPanel';
import QuestionInput from '../teaching/QuestionInput';
import OutputBox from '../teaching/OutputBox';
import { useAppStore } from '../../store/useAppStore';
import { generateTeachingSteps, buildIntegralContext, askQuestion } from '../../services/llmService';

function DesktopLayout() {
  const parsedIntegral = useAppStore((s) => s.parsedIntegral);
  const appFlow = useAppStore((s) => s.appFlow);
  const setAppFlow = useAppStore((s) => s.setAppFlow);
  const setTeachingCards = useAppStore((s) => s.setTeachingCards);
  const setCurrentStep = useAppStore((s) => s.setCurrentStep);
  const rawInput = useAppStore((s) => s.rawInput);
  const variableOrder = useAppStore((s) => s.variableOrder);
  const qaHistory = useAppStore((s) => s.qaHistory);
  const addQAItem = useAppStore((s) => s.addQAItem);

  const [isGenerating, setIsGenerating] = useState(false);
  const [isAsking, setIsAsking] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // 构建积分上下文的辅助函数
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

  // 开始换序 - 调用 LLM 生成教学步骤
  const handleStartTeaching = async () => {
    if (!parsedIntegral) return;

    setIsGenerating(true);
    setErrorMsg('');

    try {
      const context = getContext();
      if (!context) return;

      const cards = await generateTeachingSteps(context);
      setTeachingCards(cards);
      setCurrentStep(0);
      setAppFlow('teaching');
    } catch (error: any) {
      console.error('生成教学步骤失败:', error);
      setErrorMsg(error.message || '生成失败，请重试');
    } finally {
      setIsGenerating(false);
    }
  };

  // 退出教学流程
  const handleExitTeaching = () => {
    useAppStore.getState().resetToInput();
  };

  // 学生提问
  const handleAskQuestion = async (question: string) => {
    const context = getContext();
    if (!context) return;

    setIsAsking(true);

    try {
      const answer = await askQuestion(question, context);
      addQAItem({
        question,
        answer,
        timestamp: Date.now(),
      });
    } catch (error: any) {
      addQAItem({
        question,
        answer: '抱歉，AI 回答生成失败，请稍后重试。',
        timestamp: Date.now(),
      });
    } finally {
      setIsAsking(false);
    }
  };

  return (
    <div className="flex flex-col lg:flex-row h-[calc(100vh-56px)]">
      <div className="lg:w-[60%] w-full h-[40vh] lg:h-full border-r border-gray-200">
        {parsedIntegral ? (
          <Scene3D />
        ) : (
          <div className="flex items-center justify-center h-full bg-gray-50 text-gray-400">
            3D 可视化区
          </div>
        )}
      </div>

      <div className="lg:w-[40%] w-full h-[60vh] lg:h-full p-4 overflow-y-auto">
        {appFlow === 'input' ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                请输入原始积分表达式：
              </label>
              <IntegralInput />
            </div>

            {/* 拖拽排序区域 */}
            {parsedIntegral && <DragSortArea />}

            {/* 开始换序按钮 */}
            {parsedIntegral && (
              <div className="space-y-2">
                <button
                  onClick={handleStartTeaching}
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
                  {isGenerating ? (
                    <>
                      <svg className="animate-spin w-5 h-5" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      正在生成教学步骤...
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                      </svg>
                      开始换序
                    </>
                  )}
                </button>

                {errorMsg && (
                  <p className="text-sm text-red-500 text-center">{errorMsg}</p>
                )}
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
                      onClick={() => {
                        const store = useAppStore.getState();
                        store.setRawInput(example);
                      }}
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
          <div className="space-y-4">
            <button
              onClick={handleExitTeaching}
              className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 transition-colors duration-200"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              返回输入
            </button>

            {/* 教学面板 */}
            <TeachingPanel />

            {/* AI 问答区域 */}
            <div className="space-y-3 pt-3 border-t border-gray-100">
              <OutputBox qaHistory={qaHistory} isLoading={isAsking} />
              <QuestionInput onSubmit={handleAskQuestion} isLoading={isAsking} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default DesktopLayout;
