interface OrnamentDividerProps {
  theme?: 'dark' | 'light';
  align?: 'left' | 'center';
  className?: string;
}

export function OrnamentDivider({
  theme = 'dark',
  align = 'center',
  className = '',
}: OrnamentDividerProps) {
  const lineColor = theme === 'dark' ? 'bg-[#C9A45E]/35' : 'bg-[#96702E]/30';
  const diamondBorder = theme === 'dark' ? 'border-[#C9A45E]' : 'border-[#96702E]';

  return (
    <div
      className={`flex items-center gap-3 ${align === 'center' ? 'justify-center' : 'justify-start'} ${className}`}
      aria-hidden="true"
    >
      {align === 'center' && <span className={`h-px w-10 ${lineColor}`} />}
      <span className={`w-1.5 h-1.5 rotate-45 border ${diamondBorder} shrink-0`} />
      <span className={`h-px w-14 ${lineColor}`} />
    </div>
  );
}
