import type { ReactNode } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import clsx from 'clsx';

export interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  variant?: 'primary' | 'secondary' | 'subtle' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  children: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className,
  children,
  disabled,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <motion.button
      type={type}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 420, damping: 28 }}
      disabled={disabled}
      className={clsx(
        'inline-flex items-center justify-center gap-2 font-medium rounded-btn transition-colors select-none',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2',
        'disabled:opacity-50 disabled:cursor-not-allowed',
        size === 'sm' && 'min-h-[38px] px-3.5 text-[13px]',
        size === 'md' && 'min-h-[44px] px-4 text-[14px]',
        size === 'lg' && 'min-h-[50px] px-5 text-[15px] font-semibold',
        variant === 'primary' &&
          'bg-gradient-to-b from-accent to-accent-deep text-white shadow-glow hover:brightness-105',
        variant === 'secondary' &&
          'bg-surface text-ink border border-line shadow-warm-sm hover:bg-surface-2',
        variant === 'subtle' && 'bg-accent-soft text-accent-deep hover:brightness-95',
        variant === 'ghost' && 'bg-transparent text-muted hover:bg-surface-2 hover:text-ink',
        variant === 'danger' && 'bg-[var(--bad-soft)] text-bad hover:brightness-95',
        fullWidth && 'w-full',
        className
      )}
      {...rest}
    >
      {children}
    </motion.button>
  );
}
