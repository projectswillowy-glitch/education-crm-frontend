import { IconAlertCircle, IconCalendarClock, IconUserCheck } from '@tabler/icons-react';
import type { FollowUpStats } from '@/types/dashboard';
import { dashboardCardClass } from './dashboard-layout';
import { Odometer } from './odometer';

const numberFormat = new Intl.NumberFormat('en-IN');

export function FollowUpQueues({ stats }: { stats: FollowUpStats }) {
  const queues = [
    {
      label: 'Overdue follow-ups',
      count: stats.overdueCount,
      icon: IconAlertCircle,
      tone: stats.overdueCount ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300' : 'bg-muted text-muted-foreground',
      description: stats.overdueCount ? 'Needs attention' : 'All caught up',
    },
    {
      label: 'Due today',
      count: stats.todayCount,
      icon: IconCalendarClock,
      tone: 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300',
      description: stats.todayCount ? 'On today’s schedule' : 'Clear for today',
    },
    {
      label: 'Interested leads',
      count: stats.interestedLeadsCount,
      icon: IconUserCheck,
      tone: 'bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300',
      description: 'Confirmed interest',
    },
  ];

  return (
    <section aria-labelledby="dashboard-queues" className={dashboardCardClass}>
      <div className="space-y-1">
        <h2 id="dashboard-queues" className="text-lg font-semibold tracking-tight sm:text-xl">
          Follow-up queues
        </h2>
        <p className="text-xs leading-snug text-muted-foreground @min-[640px]/dashboard:min-h-8">
          Pending follow-ups and interested leads
        </p>
      </div>
      <ul className="flex flex-1 flex-col justify-center gap-3 sm:gap-4">
        {queues.map(({ label, count, icon: Icon, tone, description }) => (
          <li key={label} className="flex min-h-16 items-center gap-3 rounded-xl border border-border/60 bg-background/60 p-3">
            <span className={'flex size-10 shrink-0 items-center justify-center rounded-xl ' + tone}>
              <Icon aria-hidden="true" className="size-5" stroke={1.7} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold leading-snug">{label}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
            </div>
            <span className="max-w-[42%] break-all text-right text-xl font-semibold tracking-tight tabular-nums">
              <Odometer value={numberFormat.format(count)} />
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
