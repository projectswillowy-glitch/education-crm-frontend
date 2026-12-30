import type { StudentType } from '@/types/data-management';
import { CachedCourseBrowser } from './cached-course-browser';

interface CourseBrowserProps { studentType: StudentType; finder?: boolean }
export function CourseBrowser({ studentType, finder = false }: CourseBrowserProps) {
  return <CachedCourseBrowser studentType={studentType} finder={finder} />;
}
