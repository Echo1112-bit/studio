
'use client';

import { cn } from '@/lib/utils';
import { format } from 'date-fns';

interface StampProps {
  date: string;
  className?: string;
}

export const Stamp = ({ date, className }: StampProps) => {
  const formattedDate = format(new Date(date), 'HH:mm - MMM dd, yyyy');
  return (
    <div
      className={cn(
        'absolute z-10 border-2 border-red-500 p-1 transform-gpu -rotate-15 select-none pointer-events-none',
        'bg-red-500/10',
        className
      )}
    >
      <div className="border border-red-500 px-6 py-2 text-center">
        <p className="text-2xl font-bold uppercase tracking-widest text-red-500">
          Completed
        </p>
        <p className="text-xs font-mono text-red-500/80">{formattedDate}</p>
      </div>
    </div>
  );
};
