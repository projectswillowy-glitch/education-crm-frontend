import { DashboardSkeleton } from '@/components/dashboard/dashboard-skeleton';
import { Skeleton } from '@/components/ui/skeleton';

export default function Loading() {
  return (
    <div className="flex min-h-svh bg-background">
      <aside aria-hidden="true" className="hidden w-64 shrink-0 space-y-6 border-r p-4 md:block motion-reduce:[&_*]:animate-none">
        <Skeleton className="h-10 w-40" />
        {Array.from({ length: 7 }, (_, index) => (
          <Skeleton key={index} className="h-9 w-full" />
        ))}
      </aside>
      <main className="min-w-0 flex-1">
        <DashboardSkeleton />
      </main>
    </div>
  );
}
