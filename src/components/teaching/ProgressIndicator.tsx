interface ProgressIndicatorProps {
  current: number;
  total: number;
}

function ProgressIndicator({ current, total }: ProgressIndicatorProps) {
  return (
    <div className="flex gap-1.5 items-center justify-center">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={`
            w-2.5 h-2.5 rounded-full transition-colors duration-200
            ${i === current ? 'bg-blue-500 scale-110' : 'bg-gray-300'}
          `}
        />
      ))}
    </div>
  );
}

export default ProgressIndicator;
