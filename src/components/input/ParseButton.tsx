interface ParseButtonProps {
  onClick: () => void;
  disabled?: boolean;
  isLoading?: boolean;
}

function ParseButton({ onClick, disabled = false, isLoading = false }: ParseButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled || isLoading}
      className={`
        px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200
        ${disabled || isLoading
          ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
          : 'bg-blue-500 text-white hover:bg-blue-600 active:bg-blue-700 shadow-sm hover:shadow-md'
        }
      `}
    >
      {isLoading ? (
        <span className="flex items-center gap-1.5">
          <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          解析中...
        </span>
      ) : (
        '解析'
      )}
    </button>
  );
}

export default ParseButton;
