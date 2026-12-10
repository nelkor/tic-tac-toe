interface MarkProps {
  value: 'X' | 'O';
  className?: string;
}

export function Mark({ value, className = '' }: MarkProps) {
  return (
    <svg
      className={`mark mark--${value.toLowerCase()} ${className}`}
      viewBox="0 0 40 40"
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
      strokeLinecap="round"
      aria-hidden="true"
    >
      {value === 'X' ? <path d="m10 10 20 20M30 10 10 30" /> : <circle cx="20" cy="20" r="13" />}
    </svg>
  );
}
