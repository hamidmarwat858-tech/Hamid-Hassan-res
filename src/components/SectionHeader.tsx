import React from 'react';

interface SectionHeaderProps {
  kicker: string;
  title: string;
  subtitle?: string;
  theme?: 'dark' | 'light';
  align?: 'left' | 'center';
  action?: React.ReactNode;
  className?: string;
}

export function SectionHeader({
  kicker,
  title,
  subtitle,
  theme = 'light',
  align = 'left',
  action,
  className = '',
}: SectionHeaderProps) {
  const isDark = theme === 'dark';

  if (align === 'center') {
    return (
      <div className={`max-w-2xl mx-auto text-center ${className}`}>
        <p
          className={`text-xs font-medium tracking-[0.18em] mb-3 ${
            isDark ? 'text-[#C9A45E]' : 'text-[#96702E]'
          }`}
        >
          {kicker}
        </p>
        <h2
          className={`font-display text-3xl sm:text-4xl lg:text-[3.1rem] font-medium leading-[1.08] tracking-[-0.01em] text-balance ${
            isDark ? 'text-[#F5F0E6]' : 'text-[#1A1815]'
          }`}
        >
          {title}
        </h2>
        {subtitle && (
          <p
            className={`mt-4 text-sm sm:text-base leading-relaxed max-w-xl mx-auto ${
              isDark ? 'text-[#A69F93]' : 'text-[#5E564A]'
            }`}
          >
            {subtitle}
          </p>
        )}
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b ${
        isDark ? 'border-[#F5F0E6]/12' : 'border-[#1A1815]/12'
      } ${className}`}
    >
      <div className="max-w-2xl">
        <p
          className={`text-xs font-medium tracking-[0.18em] mb-3 ${
            isDark ? 'text-[#C9A45E]' : 'text-[#96702E]'
          }`}
        >
          {kicker}
        </p>
        <h2
          className={`font-display text-3xl sm:text-4xl lg:text-[3.1rem] font-medium leading-[1.08] tracking-[-0.01em] text-balance ${
            isDark ? 'text-[#F5F0E6]' : 'text-[#1A1815]'
          }`}
        >
          {title}
        </h2>
      </div>
      {(subtitle || action) && (
        <div className="flex flex-col items-start md:items-end gap-4 shrink-0">
          {subtitle && (
            <p
              className={`text-sm leading-relaxed max-w-sm md:text-end ${
                isDark ? 'text-[#A69F93]' : 'text-[#5E564A]'
              }`}
            >
              {subtitle}
            </p>
          )}
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
    </div>
  );
}
