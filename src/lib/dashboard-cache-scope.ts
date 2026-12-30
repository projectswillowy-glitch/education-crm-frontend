export function dashboardCacheScope(user: {
  id: string; role?: string | null; branch?: string | null; permissions?: string[];
}, sessionIdentity: string): string {
  return JSON.stringify([user.id, user.role, user.branch, [...(user.permissions || [])].sort(), sessionIdentity]);
}
