import { useState, useRef, useEffect } from 'react';
import PaperPlaneIcon from './PaperPlaneIcon';

interface QuestionInputProps {
  onSubmit: (question: string) => void;
  isLoading: boolean;
}

function QuestionInput({ onSubmit, isLoading }: QuestionInputProps) {
  const [question, setQuestion] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  // 自动聚焦
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const handleSubmit = () => {
    const trimmed = question.trim();
    if (!trimmed || isLoading) return;
    onSubmit(trimmed);
    setQuestion('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="flex items-center gap-2">
      <input
        ref={inputRef}
        type="text"
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="输入你的疑问..."
        disabled={isLoading}
        className="
          flex-1 px-3 py-2 text-sm
          bg-white border border-gray-200 rounded-lg
          placeholder:text-gray-400 text-gray-700
          focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-400
          disabled:bg-gray-50 disabled:cursor-not-allowed
          transition-all duration-200
        "
      />
      <button
        onClick={handleSubmit}
        disabled={!question.trim() || isLoading}
        className="
          p-2 rounded-lg transition-all duration-200
          flex items-center justify-center
          disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed
          bg-blue-500 text-white hover:bg-blue-600 active:bg-blue-700
          shadow-sm hover:shadow-md
        "
      >
        {isLoading ? (
          <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        ) : (
          <PaperPlaneIcon />
        )}
      </button>
    </div>
  );
}

export default QuestionInput;
