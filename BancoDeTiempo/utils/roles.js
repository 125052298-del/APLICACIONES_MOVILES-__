export const ADMIN_ROLE = 'ADMIN';
export const USER_ROLE = 'USUARIO';

export function isKnownRole(role) {
  return role === ADMIN_ROLE || role === USER_ROLE;
}

export function getRoleHomeRoute(user) {
  if (user?.role === ADMIN_ROLE) return '/admin';
  if (user?.role === USER_ROLE) return '/(tabs)';
  return '/login';
}
