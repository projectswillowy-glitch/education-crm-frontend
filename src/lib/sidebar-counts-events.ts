export function publishSidebarCounts(counts?: { enquiries: number }): void {
  if (typeof window !== 'undefined' && counts && Number.isFinite(counts.enquiries)) {
    window.dispatchEvent(new CustomEvent('crm-sidebar-counts', { detail: counts }));
  }
}
