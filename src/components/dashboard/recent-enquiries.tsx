import Link from 'next/link';
import { IconArrowUpRight, IconInbox } from '@tabler/icons-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { StatusBadge } from '@/components/ui/status-badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn, getInitials } from '@/lib/utils';
import type { Enquiry } from '@/types/enquiry';

const numberFormat = new Intl.NumberFormat('en-IN');
const dateFormat = new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});
const headClass = 'h-11 px-3 text-xs font-semibold normal-case tracking-normal sm:px-4';
const cellClass = 'px-3 py-3 whitespace-normal sm:px-4 sm:py-4';

interface RecentEnquiriesProps {
  enquiries: Enquiry[];
  total?: number;
  loadFailed: boolean;
  isTelecaller: boolean;
}

export function RecentEnquiries({ enquiries, total, loadFailed, isTelecaller }: RecentEnquiriesProps) {
  const viewAllHref = isTelecaller ? '/enquiries?assigned=me' : '/enquiries';

  return (
    <section aria-labelledby="dashboard-recent-enquiries" className="min-w-0 overflow-hidden rounded-2xl border border-border/70 bg-card">
      <div className="flex flex-wrap items-center justify-between gap-3 p-3 sm:gap-4 sm:p-4">
        <div className="space-y-1">
          <h2 id="dashboard-recent-enquiries" className="text-lg font-semibold tracking-tight text-foreground sm:text-xl">
            Recent enquiries
          </h2>
          <p className="text-xs text-muted-foreground">
            {isTelecaller ? 'Latest enquiries assigned to you' : 'Latest enquiries, newest first'}
          </p>
        </div>
        <Button asChild variant="outline" className="rounded-full bg-card shadow-none">
          <Link href={viewAllHref}>
            View all
            <IconArrowUpRight stroke={1.7} aria-hidden="true" />
          </Link>
        </Button>
      </div>

      {loadFailed || enquiries.length === 0 ? (
        <EmptyState
          icon={<IconInbox className="size-6" stroke={1.7} aria-hidden="true" />}
          title={loadFailed ? 'Recent enquiries unavailable' : 'No enquiries yet'}
          description={loadFailed ? 'Open the enquiries page to try again.' : 'New enquiries will appear here as they are recorded.'}
          className="rounded-none border-0 border-t border-solid bg-transparent"
        />
      ) : (
        <>
          <Table aria-labelledby="dashboard-recent-enquiries" className="table-fixed">
            <TableHeader className="border-y border-border/70 bg-background/70">
              <TableRow className="hover:bg-transparent">
                <TableHead scope="col" className={cn(headClass, 'w-[60%] @min-[760px]/dashboard:w-[35%] @min-[960px]/dashboard:w-[28%]')}>
                  Enquiry
                </TableHead>
                <TableHead scope="col" className={cn(headClass, 'hidden @min-[760px]/dashboard:w-[25%] @min-[760px]/dashboard:table-cell @min-[960px]/dashboard:w-[21%]')}>
                  Assigned to
                </TableHead>
                <TableHead scope="col" className={cn(headClass, 'hidden @min-[960px]/dashboard:w-[22%] @min-[960px]/dashboard:table-cell')}>
                  Service / course
                </TableHead>
                <TableHead scope="col" aria-sort="descending" className={cn(headClass, 'hidden @min-[760px]/dashboard:w-[19%] @min-[760px]/dashboard:table-cell @min-[960px]/dashboard:w-[14%]')}>
                  Created
                </TableHead>
                <TableHead scope="col" className={cn(headClass, 'w-[40%] text-right @min-[760px]/dashboard:w-[21%] @min-[960px]/dashboard:w-[15%]')}>
                  Status
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {enquiries.map((enquiry) => {
                const name = enquiry.candidateName.trim() || 'Unnamed enquiry';
                const date = new Date(enquiry.createdAt);
                const validDate = !Number.isNaN(date.getTime());
                const dateLabel = validDate ? dateFormat.format(date) : '—';
                const dateTime = validDate ? date.toISOString() : undefined;
                const assignee = enquiry.assignedTo?.name;
                const service = enquiry.requiredService?.name;
                const course = enquiry.preferredCourse?.name;

                return (
                  <TableRow key={enquiry.id} className="border-border/60 hover:bg-background/70">
                    <TableCell className={cellClass}>
                      <Link
                        href={`/enquiries/${enquiry.id}`}
                        className="group flex min-w-0 items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:gap-3"
                      >
                        <Avatar className="size-9 sm:size-11" aria-hidden="true">
                          <AvatarFallback className="bg-sky-100 text-sm font-semibold text-sky-700 dark:bg-sky-950/70 dark:text-sky-300">
                            {getInitials(name)}
                          </AvatarFallback>
                        </Avatar>
                        <span className="min-w-0 flex-1 space-y-0.5">
                          <span className="block break-words text-sm font-semibold text-foreground group-hover:text-chart-2">{name}</span>
                          <span className="block break-all text-xs text-muted-foreground">{enquiry.phone || enquiry.email || '—'}</span>
                          {validDate && <time dateTime={dateTime} className="block text-xs text-muted-foreground @min-[760px]/dashboard:hidden">{dateLabel}</time>}
                        </span>
                      </Link>
                    </TableCell>

                    <TableCell className={cn(cellClass, 'hidden @min-[760px]/dashboard:table-cell')}>
                      {assignee ? (
                        <div className="flex min-w-0 items-center gap-2.5">
                          <Avatar className="size-8" aria-hidden="true">
                            <AvatarFallback className="bg-muted text-xs font-semibold text-muted-foreground">{getInitials(assignee)}</AvatarFallback>
                          </Avatar>
                          <span className="min-w-0 break-words text-sm font-medium">{assignee}</span>
                        </div>
                      ) : (
                        <span className="text-sm text-muted-foreground">Unassigned</span>
                      )}
                    </TableCell>

                    <TableCell className={cn(cellClass, 'hidden @min-[960px]/dashboard:table-cell')}>
                      <span className="block break-words font-medium">{service || course || '—'}</span>
                      {service && course && service !== course && (
                        <span className="mt-0.5 block break-words text-xs text-muted-foreground">{course}</span>
                      )}
                    </TableCell>

                    <TableCell className={cn(cellClass, 'hidden text-muted-foreground @min-[760px]/dashboard:table-cell')}>
                      <time dateTime={dateTime}>{dateLabel}</time>
                    </TableCell>

                    <TableCell className={cn(cellClass, 'text-right')}>
                      <StatusBadge status={enquiry.status} size="sm" className="max-w-full whitespace-normal text-center" />
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          {typeof total === 'number' && (
            <p className="border-t border-border/70 p-3 text-xs text-muted-foreground sm:p-4">
              Showing {numberFormat.format(enquiries.length)} of {numberFormat.format(total)} enquiries
            </p>
          )}
        </>
      )}
    </section>
  );
}
