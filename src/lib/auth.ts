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

export function siteBase(): string {
  const base = import.meta.env.BASE_URL || '/';
  return base.endsWith('/') ? base.slice(0, -1) : base;
}

export function sitePath(path: string): string {
  const base = siteBase();
  if (!path || path === '/') return base || '/';
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${base}${clean}`;
}

export function isAdminPath(pathname = window.location.pathname): boolean {
  const target = sitePath('/admin');
  return pathname === target || pathname.startsWith(`${target}/`);
}
