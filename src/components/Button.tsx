import React from 'react';

type ButtonVariant = 'gold' | 'dark' | 'outlineLight' | 'outlineDark';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  gold: 'bg-[#C9A45E] text-[#0B0B0A] border border-[#C9A45E] hover:bg-[#D8B776] hover:border-[#D8B776] hover:shadow-[0_10px_28px_-10px_rgba(201,164,94,0.45)] active:scale-[0.985] focus-visible:ring-[#F5F0E6]',
  dark: 'bg-[#141311] text-[#F5F0E6] border border-[#141311] hover:bg-[#C9A45E] hover:border-[#C9A45E] hover:text-[#0B0B0A] active:scale-[0.985] focus-visible:ring-[#C9A45E]',
  outlineLight:
    'border border-[#F5F0E6]/35 text-[#F5F0E6] hover:border-[#C9A45E] hover:bg-[#C9A45E]/12 hover:text-[#D8B776] active:scale-[0.985] focus-visible:ring-[#C9A45E]',
  outlineDark:
    'border border-[#1A1815]/28 text-[#1A1815] hover:border-[#141311] hover:bg-[#141311] hover:text-[#F5F0E6] active:scale-[0.985] focus-visible:ring-[#96702E]',
};

const BASE_CLASSES =
  'inline-flex items-center justify-center gap-2.5 min-h-[46px] px-7 py-3 text-[12px] font-semibold uppercase tracking-[0.12em] transition-[background-color,color,border-color,box-shadow,transform] duration-250 ease-out whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent disabled:opacity-55 disabled:cursor-not-allowed disabled:pointer-events-none';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  children: React.ReactNode;
}

export function Button({
  variant = 'gold',
  className = '',
  children,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

interface LinkButtonProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: ButtonVariant;
  children: React.ReactNode;
}

export function LinkButton({
  variant = 'gold',
  className = '',
  children,
  ...props
}: LinkButtonProps) {
  return (
    <a className={`${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${className}`} {...props}>
      {children}
    </a>
  );
}
