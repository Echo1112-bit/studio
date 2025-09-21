'use client';

import { cn } from '@/lib/utils';

interface StampProps {
  text: string;
  className?: string;
}

export const Stamp = ({ text, className }: StampProps) => {
  return (
    <div
      className={cn(
        'absolute -bottom-4 -right-4 flex h-32 w-32 items-center justify-center rounded-full border-4 border-green-500 bg-green-500/10 font-bold uppercase text-green-500 opacity-80',
        'select-none transform-gpu pointer-events-none',
        className
      )}
    >
      <span className="transform -rotate-15 tracking-wider text-xl">{text}</span>
    </div>
  );
};
