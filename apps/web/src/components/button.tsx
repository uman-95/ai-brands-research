import type { ButtonHTMLAttributes } from 'react';

type ButtonVariant = 'solid' | 'ghost' | 'danger';

const variants: Record<ButtonVariant, string> = {
  solid: 'bg-[#6e39cb] text-white',
  ghost: 'bg-white text-[#6e39cb]',
  danger: 'bg-white text-[#f93131]',
};

export function Button(
  props: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant },
) {
  const { variant = 'solid', className = '', type = 'button', ...rest } = props;
  return (
    <button
      type={type}
      className={`inline-flex h-[44px] cursor-pointer items-center justify-center rounded-[8px] px-5 text-[16px] font-medium shadow-[0px_0px_4px_0px_rgba(0,0,0,0.15)] disabled:cursor-not-allowed disabled:opacity-50 sm:h-[49px] sm:px-[26px] ${variants[variant]} ${className}`}
      {...rest}
    />
  );
}
