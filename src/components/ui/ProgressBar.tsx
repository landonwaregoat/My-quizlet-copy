'use client';

interface ProgressBarProps {
  value: number; // 0 to 1
  className?: string;
  color?: string;
}

export function ProgressBar({ value, className = '', color = 'bg-indigo-500' }: ProgressBarProps) {
  const pct = Math.min(1, Math.max(0, value)) * 100;
  return (
    <div className={`h-2 bg-gray-200 rounded-full overflow-hidden ${className}`}>
      <div
        className={`h-full rounded-full transition-all duration-300 ${color}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
