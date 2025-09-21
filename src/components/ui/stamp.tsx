'use client';

import { cn } from '@/lib/utils';
import { format } from 'date-fns';

interface StampProps {
  date: string;
  className?: string;
}

export const Stamp = ({ date, className }: StampProps) => {
  const formattedDate = format(new Date(date), 'MM/dd/yyyy HH:mm');
  return (
    <div
      className={cn(
        'absolute z-10 flex items-center justify-center border-4 border-red-500 bg-red-500/80 font-bold uppercase text-white opacity-90',
        'select-none transform-gpu pointer-events-none -rotate-30 p-2 px-4 rounded-md',
        className
      )}
    >
      <div className="text-center">
        <p className="text-xl tracking-wider">COMPLETED</p>
        <p className="text-xs font-mono">{formattedDate}</p>
      </div>
    </div>
  );
};
