import Link from 'next/link';
import {
  IconArrowUpRight,
  IconChartBar,
  IconReceipt,
  IconUserCheck,
  IconUsers,
} from '@tabler/icons-react';
import { cn } from '@/lib/utils';
import { dashboardCardClass } from './dashboard-layout';

const telecallerShortcuts = [
  { label: 'My enquiries', href: '/enquiries?assigned=me', icon: IconUsers },
];

const teamShortcuts = [
  { label: 'All enquiries', href: '/enquiries', icon: IconUsers },
  { label: 'Admissions & receipts', href: '/admissions', icon: IconUserCheck },
  { label: 'Analytics & reports', href: '/reports', icon: IconChartBar },
  { label: 'Expense tracker', href: '/expenses', icon: IconReceipt },
];

export function QuickLinks({ isTelecaller }: { isTelecaller: boolean }) {
  const shortcuts = isTelecaller ? telecallerShortcuts : teamShortcuts;

  return (
    <section aria-labelledby="dashboard-shortcuts" className={cn(dashboardCardClass, '@min-[640px]/dashboard:col-span-2 @min-[960px]/dashboard:col-span-3')}>
      <h2 id="dashboard-shortcuts" className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
        Quick links
      </h2>

      <ul className="flex flex-wrap gap-3 sm:gap-4">
        {shortcuts.map(({ label, href, icon: Icon }, index) => {
          const isPrimary = index === 0;

          return (
            <li key={href} className="min-w-0 max-w-full">
              <Link
                href={href}
                className={cn(
                  'group flex min-h-12 min-w-0 max-w-full items-center gap-2.5 rounded-full border px-3.5 py-2.5 text-sm font-semibold leading-snug transition-[background-color,border-color,box-shadow] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-4',
                  isPrimary
                    ? 'border-primary bg-primary text-primary-foreground shadow-[0_3px_6px_-2px_rgba(0,0,0,0.25)] hover:bg-primary/90'
                    : 'border-border/70 bg-background/60 text-foreground hover:border-ring/35 hover:bg-accent/60'
                )}
              >
                <Icon className={cn('size-5 shrink-0', !isPrimary && 'text-muted-foreground')} stroke={1.7} aria-hidden="true" />
                <span className="min-w-0">{label}</span>
                <IconArrowUpRight
                  className="size-4 shrink-0 opacity-60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  stroke={1.7}
                  aria-hidden="true"
                />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
