import React from 'react';
import { cn } from '@/lib/utils';

interface PageContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  maxWidth?: 'default' | 'full' | 'narrow';
}

export function PageContainer({
  children,
  className,
  maxWidth = 'default',
  ...props
}: PageContainerProps) {
  return (
    <div
      className={cn(
        'mx-auto w-full min-w-0 space-y-6 p-4 sm:p-6 lg:p-8',
        maxWidth === 'default' && 'max-w-[1600px]',
        maxWidth === 'narrow' && 'max-w-5xl',
        maxWidth === 'full' && 'max-w-full',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

interface PageHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string;
  description?: React.ReactNode;
  badge?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}

export function PageHeader({
  title,
  description,
  badge,
  actions,
  className,
  ...props
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        'flex min-w-0 flex-col gap-4 pb-2 sm:flex-row sm:items-end sm:justify-between',
        className
      )}
      {...props}
    >
      <div className="min-w-0 space-y-2">
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-[28px] leading-tight font-semibold tracking-tight text-foreground sm:text-[34px]">{title}</h1>
          {badge}
        </div>
        {description && (
          <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
        )}
      </div>
      {actions && (
        <div className="flex min-w-0 flex-wrap items-center gap-2.5 sm:justify-end">{actions}</div>
      )}
    </div>
  );
}
