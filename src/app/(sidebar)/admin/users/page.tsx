import { SidebarCountsSync } from '@/components/sidebar-counts-sync';
// src/app/(sidebar)/admin/users/page.tsx
import { getUsersPage } from '@/lib/actions/auth';
import { UsersTable } from '@/components/users-table';
import { AddUserDialog } from '@/components/add-user-dialog';
import { PageContainer, PageHeader } from '@/components/ui/page-header';

export default async function UsersPage() {
  const { users, roles, branches, sidebarCounts } = await getUsersPage();

  return (
    <PageContainer>
      <SidebarCountsSync counts={sidebarCounts} />
      <PageHeader
        title="User & Access Management"
        description="Provision team member accounts, configure branch assignments, and adjust RBAC role permissions."
        actions={<AddUserDialog roles={roles} branches={branches} />}
      />

      <UsersTable users={users} roles={roles} branches={branches} />
    </PageContainer>
  );
}
