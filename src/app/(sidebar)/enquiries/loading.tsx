import { GenericTablePageSkeleton } from '@/components/ui/table-skeleton';

export default function EnquiriesLoading() {
  return (
    <div role="status" aria-label="Loading enquiries" className="motion-reduce:[&_*]:animate-none">
      <span className="sr-only">Loading enquiries…</span>
      <div aria-hidden="true">
        <GenericTablePageSkeleton columnCount={8} rowCount={10} actionCount={2} />
      </div>
    </div>
  );
}
