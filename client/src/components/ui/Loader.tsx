import { cn } from '../../lib/utils';
import React from 'react';

interface LoaderProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const Loader = ({ className, size = 'md' }: LoaderProps) => {
  const sizeClasses = {
    sm: 'h-1 w-1',
    md: 'h-1.5 w-1.5',
    lg: 'h-3 w-3',
  };

  return (
    <div className={cn("flex space-x-1 items-center justify-center", className)}>
      <div className={cn("rounded-full bg-current animate-[bounce_1s_infinite_-0.3s]", sizeClasses[size])}></div>
      <div className={cn("rounded-full bg-current animate-[bounce_1s_infinite_-0.15s]", sizeClasses[size])}></div>
      <div className={cn("rounded-full bg-current animate-[bounce_1s_infinite]", sizeClasses[size])}></div>
    </div>
  );
};

export const Skeleton = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => {
  return (
    <div
      className={cn("animate-pulse rounded-none bg-secondary/50", className)}
      {...props}
    />
  );
};
