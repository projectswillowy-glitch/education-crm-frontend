import { Suspense } from 'react';
import { refreshListPage } from '@/server/actions/list-page-cache';
import { StudentList, type StudentListProps } from './student-list';
import { StudentStreamGate } from './student-stream-gate';
import { StudentListSkeleton } from './student-list-skeleton';
async function InitialStudents({ request, ...props }: StudentListProps & {
  request: ReturnType<typeof refreshListPage<'students'>>;
}) {
  const result = await request;
  return <StudentList {...props} initial={result.success ? { scope: result.scope, data: result.data } : undefined} />;
}
export function StreamedStudentList(props: StudentListProps) {
  const request = refreshListPage('students', { page: 1, limit: 10, studentType: props.studentType });
  return <StudentStreamGate {...props}><Suspense fallback={<StudentListSkeleton />}>
    <InitialStudents {...props} request={request} />
  </Suspense></StudentStreamGate>;
}
