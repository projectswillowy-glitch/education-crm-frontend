import {
  IconBooks,
  IconListSearch,
  IconCash,
  IconHome2,
  IconDatabase,
  IconFileInvoice,
  IconFileText,
  IconUserPlus,
  IconUsers,
  IconSchool,
  IconChartBar
} from '@tabler/icons-react';
import type { SidebarData } from '@/types/navigation';
import { APP_CONFIG } from '@/config/app';

export const studentSections = [
  {
    title: 'International',
    items: [
      { title: 'Applications', url: '/international/applications', icon: IconFileText },
      { title: 'Courses', url: '/international/courses', icon: IconBooks },
      { title: 'Course Finder', url: '/international/course-finder', icon: IconListSearch },
    ],
  },
  {
    title: 'Domestic',
    items: [
      { title: 'Admissions', url: '/domestic/admissions', icon: IconSchool },
      { title: 'Courses', url: '/domestic/courses', icon: IconBooks },
      { title: 'Course Finder', url: '/domestic/course-finder', icon: IconListSearch },
    ],
  },
];

export const SIDEBAR_DATA: SidebarData = {
  user: {
    id: '1',
    name: 'User',
    email: 'user@elevate.com',
    image: '/avatars/default.jpg',
  },
  navMain: [
    {
      title: 'Dashboard',
      url: '/dashboard',
      icon: IconHome2,
    },
    {
      title: 'Enquiries',
      url: '/enquiries',
      icon: IconUsers,
    },
    {
      title: 'Students',
      url: '/admissions',
      icon: IconSchool,
    },
    {
      title: 'Proposals',
      url: '/proposals',
      icon: IconFileText,
    },
  ],
  admin: [
    {
      title: 'Reports',
      url: '/reports',
      icon: IconChartBar,
    },
    {
      title: 'Data Management',
      url: '/admin/data-management',
      icon: IconDatabase,
    },
    {
      title: 'Users',
      url: '/admin/users',
      icon: IconUserPlus,
    },
  ],
  navSecondary: [
    {
      title: 'Invoices',
      url: '/invoices',
      icon: IconFileInvoice,
    },
    {
      title: 'Expenses',
      url: '/expenses',
      icon: IconCash,
    },
  ],
};

export const COMPANY_INFO = {
  name: APP_CONFIG.name,
  description: APP_CONFIG.description,
} as const;
