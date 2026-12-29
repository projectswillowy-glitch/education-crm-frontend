import { auth } from '@/lib/auth';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { Suspense } from 'react';
import { AdmissionPaymentReportContent } from '@/components/reports/financial/admission-payment-report-content';
import { FinancialReportSkeleton } from '@/components/reports/financial/financial-report-skeleton';

export default async function AdmissionPaymentReportPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect('/login');
  }

  // Check role-based access
  const userRole = session.user.role || 'telecaller';
  const hasAccess = ['admin', 'executive'].includes(userRole);

  if (!hasAccess) {
    redirect('/reports');
  }

  return (
    <div className="flex flex-1 flex-col">
      <div className="@container/main mx-auto flex w-full min-w-0 max-w-[1600px] flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">
        <Suspense fallback={<FinancialReportSkeleton />}>
          <AdmissionPaymentReportContent />
        </Suspense>
      </div>
    </div>
  );
}