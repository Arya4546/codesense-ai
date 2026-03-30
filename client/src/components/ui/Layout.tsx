import React from 'react';
import { cn } from '../../lib/utils';

export const Section = ({ className, children, id }: { className?: string; children: React.ReactNode; id?: string }) => {
  return (
    <section id={id} className={cn("px-6 py-24 md:py-32", className)}>
      <div className="mx-auto max-w-7xl">
        {children}
      </div>
    </section>
  );
};

export const Badge = ({ children, className }: { children: React.ReactNode, className?: string }) => {
  return (
    <span className={cn("inline-flex items-center rounded-full border px-2.5 py-0.5 font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80 text-xs", className)}>
      {children}
    </span>
  );
};
