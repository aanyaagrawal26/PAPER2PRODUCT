interface ProgressProps {
  value: number;
  label?: string;
  showPercentage?: boolean;
}

export function Progress({ value, label, showPercentage = false }: ProgressProps) {
  const clamped = Math.min(100, Math.max(0, value));

  return (
    <div className="w-full">
      {(label || showPercentage) && (
        <div className="flex justify-between items-center mb-1">
          {label && (
            <span className="text-xs font-mono text-[#5C5750]">{label}</span>
          )}
          {showPercentage && (
            <span className="text-xs font-mono text-[#5C5750] ml-auto">
              {clamped}%
            </span>
          )}
        </div>
      )}
      <div
        className="w-full h-1 bg-[#DDD5C8] rounded-full overflow-hidden"
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <div
          className="h-full bg-[#3D6B4F] rounded-full transition-all duration-500 ease-out"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
