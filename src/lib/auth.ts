const ADMIN_ROLES = new Set([
  'ADMIN',
  'Super Admin',
  'Admin',
  'Specialist',
  'Support',
  'Moderator',
  'Finance',
  'MANAGER',
]);

export function isAdminRole(role?: string | null): boolean {
  if (!role) return false;
  return ADMIN_ROLES.has(role);
}

export function isSuperAdminRole(role?: string | null): boolean {
  return role === 'Super Admin' || role === 'ADMIN';
}
