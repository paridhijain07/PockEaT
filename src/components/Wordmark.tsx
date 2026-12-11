import clsx from 'clsx';

interface WordmarkProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'text-[20px]',
  md: 'text-[26px]',
  lg: 'text-[36px]',
  xl: 'text-[48px]',
};

export function Wordmark({ size = 'md', className }: WordmarkProps) {
  return (
    <span
      className={clsx(
        'font-display font-semibold tracking-tight text-ink select-none leading-none inline-flex items-baseline',
        SIZE_CLASSES[size],
        className
      )}
    >
      <span>Pock</span>
      <span className="text-accent italic font-bold px-[0.5px]">Ea</span>
      <span className="font-bold">T</span>
    </span>
  );
}
