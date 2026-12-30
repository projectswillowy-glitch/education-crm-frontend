import { Skeleton } from '@/components/ui/skeleton';
import { Table, TableBody, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { TableSkeletonRows } from '@/components/ui/table-skeleton';

interface EnquiryListSkeletonProps {
  isMobile?: boolean;
  rowCount?: number;
  bulkSelection?: boolean;
}

export function EnquiryListSkeleton({ isMobile = false, rowCount = 10, bulkSelection = false }: EnquiryListSkeletonProps) {
  const count = Math.min(rowCount, 10);
  return (
    <div role="status" aria-label="Loading enquiries" className="motion-reduce:[&_*]:animate-none">
      <span className="sr-only">Loading enquiries…</span>
      <div aria-hidden="true">
        {isMobile ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: count }, (_, index) => (
              <div key={index} className="space-y-4 rounded-xl border p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-5 w-2/3" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                  <Skeleton className="h-6 w-20 rounded-full" />
                </div>
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
                <div className="flex gap-2 border-t pt-3">
                  <Skeleton className="h-8 flex-1" />
                  <Skeleton className="h-8 flex-1" />
                  <Skeleton className="h-8 w-8" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                {bulkSelection && <TableHead className="w-12"><Skeleton className="size-4" /></TableHead>}
                {['Candidate', 'Contact', 'Preferred Course', 'Status', 'Assigned To', 'Assigned By', 'Date', 'Actions'].map(title => (
                  <TableHead key={title} className={title === 'Actions' ? 'text-right' : undefined}>{title}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableSkeletonRows rowCount={count} columnCount={bulkSelection ? 9 : 8} />
            </TableBody>
          </Table>
        )}
        <div className="flex items-center justify-between gap-4 border-t p-4">
          <Skeleton className="h-4 w-36" />
          <div className="flex gap-2">
            <Skeleton className="h-8 w-16" />
            <Skeleton className="h-8 w-16" />
          </div>
        </div>
      </div>
    </div>
  );
}
