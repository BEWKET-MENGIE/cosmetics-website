import type { ReactNode } from 'react';

interface UniformCardProps {
  children: ReactNode;
  className?: string;
  height?: 'compact' | 'standard' | 'large';
  interactive?: boolean;
}

const HEIGHT_CLASS = {
  compact: 'h-[180px]',
  standard: 'h-[500px]',
  large: 'h-[560px]',
};

export function UniformCard({
  children,
  className = '',
  height = 'standard',
  interactive = true,
}: UniformCardProps) {
  return (
    <article
      className={`uniform-card group w-full overflow-hidden rounded-2xl ${HEIGHT_CLASS[height]} ${
        interactive ? 'hover:border-emerald-500 hover:-translate-y-1 hover:shadow-xl' : ''
      } ${className}`}
    >
      {children}
    </article>
  );
}
