import Link from 'next/link';
import Image from 'next/image';
import { IconArrowUpRight } from '@tabler/icons-react';
import { cn } from '@/lib/utils';
import { metricPalette } from '@/lib/metric-palette';
import { Odometer } from './odometer';
import type { DashboardStats } from '@/types/dashboard';

const numberFormat = new Intl.NumberFormat('en-IN');

const metricStyles = {
  'total-enquiries': metricPalette.blue,
  'new-enquiries': metricPalette.peach,
  'pending-follow-ups': metricPalette.green,
  'total-calls': metricPalette.lavender,
} as const;

interface KpiCardProps {
  metric: keyof typeof metricStyles;
  title: string;
  value: string | null;
  href?: string;
}

export function KpiCard({ metric, title, value, href }: KpiCardProps) {
  const className = cn(
    'group relative isolate flex min-h-36 min-w-0 flex-col justify-between gap-2 overflow-hidden rounded-2xl p-3 text-foreground ring-1 ring-inset ring-white/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:min-h-44 sm:p-4 dark:ring-white/10',
    metricStyles[metric]
  );
  const content = (
    <>
      <span aria-hidden="true" className="pointer-events-none absolute -bottom-10 -right-10 h-24 w-[130%] -rotate-6 rounded-[50%] bg-white/30 dark:bg-white/5" />

      <div className="relative flex min-w-0 items-start justify-between gap-1.5">
        <span className="min-w-0 break-all text-[32px] leading-none font-semibold tracking-tight tabular-nums sm:text-[40px] xl:text-[36px] 2xl:text-[44px]">
          <Odometer value={value} />
        </span>
        {href && <IconArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-foreground/50 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" stroke={1.7} />}
      </div>

      <div className="relative flex min-w-0 items-end justify-between gap-1">
        <span className="min-w-0 flex-1 pb-1 text-xs leading-snug font-semibold sm:text-sm">
          {title}
        </span>
        <Image
          src={`/images/dashboard/${metric}.webp`}
          alt=""
          width={384}
          height={384}
          loading="eager"
          unoptimized
          draggable={false}
          className="pointer-events-none size-16 shrink-0 object-contain select-none min-[400px]:size-20 sm:size-24 2xl:size-28"
        />
      </div>
    </>
  );

  return href ? (
    <Link href={href} className={cn(className, 'transition-shadow hover:shadow-md')}>{content}</Link>
  ) : (
    <div className={className}>{content}</div>
  );
}

export function DashboardTotals({ stats }: { stats?: DashboardStats }) {
  const totals = [
    { metric: 'total-enquiries', title: 'Total enquiries', value: stats?.totalEnquiries, href: '/enquiries' },
    { metric: 'new-enquiries', title: 'New enquiries', value: stats?.newEnquiries, href: '/enquiries' },
    { metric: 'pending-follow-ups', title: 'Pending follow-ups', value: stats?.pendingFollowUps },
    { metric: 'total-calls', title: 'Total calls', value: stats?.totalCalls },
  ] as const;

  return (
    <section aria-label="Enquiry and call totals" aria-busy={!stats} className="grid grid-cols-1 gap-3 sm:gap-4 @min-[336px]/dashboard:grid-cols-2 @min-[860px]/dashboard:grid-cols-4">
      {totals.map(({ metric, value, ...card }) => (
        <KpiCard key={metric} metric={metric} value={value === undefined ? null : numberFormat.format(value)} {...card} />
      ))}
    </section>
  );
}
