'use client';

import type { PerformanceMetrics } from '@/types/dashboard';
import { dashboardCardClass, dashboardMetricsClass } from './dashboard-layout';
import { interpolateMetric, MetricValue, useMetricProgress } from './metric-animation';

const numberFormat = new Intl.NumberFormat('en-IN');
const gaugePath = 'M 25 132 A 107 107 0 0 1 239 132';

export function ConversionPerformance({ metrics }: { metrics: PerformanceMetrics }) {
  const conversionRate = Number.isFinite(metrics.conversionRate)
    ? Math.min(100, Math.max(0, metrics.conversionRate))
    : 0;
  const formattedRate = `${numberFormat.format(conversionRate)}%`;
  const supportingMetrics = [
    { label: 'Assigned enquiries', value: metrics.totalEnquiries },
    { label: 'Interest rate', value: metrics.interestRate, suffix: '%' },
    { label: 'Total calls logged', value: metrics.totalCalls },
  ];
  const values = [conversionRate, ...supportingMetrics.map(({ value }) => value)];
  const progress = useMetricProgress(values.join('|'), values.some((value) => Number.isFinite(value) && value !== 0));
  const currentRate = interpolateMetric(conversionRate, progress);

  return (
    <section aria-labelledby="dashboard-performance" className={dashboardCardClass}>
      <div className="space-y-1">
        <h2 id="dashboard-performance" className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
          Conversion &amp; performance
        </h2>
        <p className="text-xs leading-snug text-muted-foreground @min-[640px]/dashboard:min-h-8">
          {metrics.totalEnquiries > 0 ? 'Recent conversions as a share of total enquiries' : 'No enquiries recorded yet'}
        </p>
      </div>

      <div className="flex flex-1 flex-col justify-center gap-2">
        <div
          role="meter"
          aria-label="Conversion rate"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={conversionRate}
          aria-valuetext={formattedRate}
          className="relative mx-auto w-full max-w-[260px]"
        >
          <svg viewBox="0 0 264 138" className="block h-auto w-full" fill="none" aria-hidden="true" focusable="false">
            <path d="M 7 132 A 125 125 0 0 1 257 132" stroke="var(--muted)" strokeWidth="3" />
            <path d="M 13 132 A 119 119 0 0 1 251 132" stroke="var(--border)" strokeWidth="2" />
            <path d={gaugePath} stroke="var(--border)" strokeWidth="20" />
            {conversionRate > 0 && (
              <path
                d={gaugePath}
                pathLength={100}
                stroke="var(--chart-1)"
                strokeWidth="20"
                strokeDasharray={`${conversionRate * progress} 100`}
              />
            )}
          </svg>
          <div className="absolute inset-x-0 bottom-[7%] flex flex-col items-center gap-1 text-center">
            <span className="text-[34px] leading-none font-semibold tracking-tight tabular-nums sm:text-[40px]">
              <MetricValue value={conversionRate} current={currentRate} suffix="%" />
            </span>
            <span className="text-xs font-medium text-muted-foreground">Conversion rate</span>
          </div>
        </div>
        <div aria-hidden="true" className="mx-auto flex w-full max-w-[260px] justify-between px-2 text-[11px] font-medium text-muted-foreground tabular-nums">
          <span>0%</span>
          <span>100%</span>
        </div>
      </div>

      <dl className={dashboardMetricsClass}>
        {supportingMetrics.map(({ label, value, suffix }) => (
          <div key={label} className="flex min-w-0 flex-col gap-1">
            <dt className="order-2 text-xs leading-snug text-muted-foreground">{label}</dt>
            <dd className="order-1 min-w-0 break-all text-lg font-semibold tracking-tight tabular-nums sm:text-xl">
              <MetricValue value={value} current={interpolateMetric(value, progress)} suffix={suffix} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
