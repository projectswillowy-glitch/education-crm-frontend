'use client';

import type { RecentActivity } from '@/types/dashboard';
import { dashboardCardClass, dashboardMetricsClass } from './dashboard-layout';
import { interpolateMetric, MetricValue, useMetricProgress } from './metric-animation';

const numberFormat = new Intl.NumberFormat('en-IN');
const segmentCount = 32;

export function ActivityOverview({ activity }: { activity: RecentActivity }) {
  const metrics = [
    { label: 'New enquiries', count: activity.newEnquiries.count, color: 'var(--chart-1)' },
    { label: 'Calls made', count: activity.callsMade.count, color: 'var(--chart-2)' },
    { label: 'Enrolments', count: activity.enrollments.count, color: '#8fc9f5' },
  ];
  const total = metrics.reduce((sum, metric) => sum + metric.count, 0);
  const progress = useMetricProgress(metrics.map(({ count }) => count).join('|'), total > 0);
  const currentCounts = metrics.map(({ count }) => interpolateMetric(count, progress));
  const currentTotal = currentCounts.reduce((sum, count) => sum + count, 0);
  const magnitude = 10 ** Math.floor(Math.log10(Math.max(1, total)));
  const step = Math.max(1, magnitude / 2);
  const scaleMax = Math.max(10, Math.ceil(total / step) * step);

  // Split the shared scale by activity type so each colour represents its actual count.
  let offset = 0;
  const colorStops = metrics.filter(({ count }) => count > 0).map(({ count, color }) => {
    const start = (offset / scaleMax) * progress * 100;
    offset += count;
    const end = (offset / scaleMax) * progress * 100;
    return `${color} ${start}% ${end}%`;
  });
  colorStops.push(`var(--border) ${(total / scaleMax) * progress * 100}%`, 'var(--border) 100%');
  const gradient = `linear-gradient(to right, ${colorStops.join(', ')})`;

  return (
    <section aria-labelledby="dashboard-activity" className={dashboardCardClass}>
      <div className="space-y-1">
        <h2 id="dashboard-activity" className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
          Activity overview
        </h2>
        <p className="text-xs leading-snug text-muted-foreground @min-[640px]/dashboard:min-h-8">Recorded activity in the last 7 days</p>
      </div>

      <div className="flex flex-1 flex-col justify-center gap-3 sm:gap-4">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="min-w-0 break-all text-[40px] leading-none font-semibold tracking-tight tabular-nums sm:text-[46px]">
            <MetricValue value={total} current={currentTotal} />
          </span>
          <span className="text-sm font-medium text-muted-foreground">{total === 1 ? 'activity' : 'activities'}</span>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-muted-foreground tabular-nums" aria-hidden="true">
            <span>0</span>
            <span>Scale max {numberFormat.format(scaleMax)}</span>
          </div>
          <div
            role="img"
            aria-label={`Activity breakdown on a scale of 0 to ${numberFormat.format(scaleMax)}: ${metrics.map(({ label, count }) => `${label} ${numberFormat.format(count)}`).join(', ')}`}
            className="grid gap-0.5 2xl:gap-1"
            style={{ gridTemplateColumns: `repeat(${segmentCount}, minmax(0, 1fr))` }}
          >
            {Array.from({ length: segmentCount }, (_, index) => (
              <span
                key={index}
                aria-hidden="true"
                className="h-12 rounded-full bg-border sm:h-[52px]"
                style={{
                  backgroundImage: gradient,
                  backgroundSize: `${segmentCount * 100}% 100%`,
                  backgroundPosition: `${(index / (segmentCount - 1)) * 100}% center`,
                }}
              />
            ))}
          </div>
        </div>

        {total === 0 && (
          <p className="text-xs text-muted-foreground">No activity recorded in the last 7 days.</p>
        )}
      </div>

      <dl className={dashboardMetricsClass}>
        {metrics.map(({ label, count, color }, index) => (
          <div key={label} className="flex min-w-0 flex-col gap-1">
            <dt className="order-2 flex items-start gap-1.5 text-xs leading-snug text-muted-foreground">
              <span aria-hidden="true" className="mt-0.5 size-2 shrink-0 rounded-full" style={{ backgroundColor: color }} />
              <span>{label}</span>
            </dt>
            <dd className="order-1 min-w-0 break-all text-lg font-semibold tracking-tight tabular-nums sm:text-xl">
              <MetricValue value={count} current={currentCounts[index]} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
