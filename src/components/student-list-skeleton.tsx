import { Skeleton } from './ui/skeleton';
export function StudentListSkeleton() {
  return <div role="status" aria-label="Loading students" className="w-full space-y-4 p-5">
    <Skeleton className="h-9 w-48" />
    {Array.from({ length: 10 }, (_, i) => <Skeleton key={i} className="h-14 w-full" />)}
  </div>;
}
