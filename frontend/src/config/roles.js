export const ROLES = {
  ADMINISTRADOR: 'Administrador',
  ORDENADOR: 'Ordeñador',
  SANIDAD: 'Encargado de Sanidad y Nutrición',
  VENTAS: 'Agente de Ventas',
  BODEGA: 'Encargado de Bodega',
};

const allRoutes = [
  '/',
  '/catalogos',
  '/animales',
  '/lotes',
  '/inventario',
  '/alimentacion-sanidad',
  '/produccion-lechera',
  '/ventas',
  '/personal',
];

export const ROLE_PERMISSIONS = {
  [ROLES.ADMINISTRADOR]: allRoutes,
  [ROLES.ORDENADOR]: ['/', '/lotes', '/produccion-lechera'],
  [ROLES.SANIDAD]: ['/', '/lotes', '/alimentacion-sanidad'],
  [ROLES.VENTAS]: ['/', '/lotes', '/ventas'],
  [ROLES.BODEGA]: ['/', '/lotes', '/inventario'],
};

export function hasAccess(rol, path) {
  if (!rol) return false;
  const permissions = ROLE_PERMISSIONS[rol];
  if (!permissions) return false;
  return permissions.includes(path);
}

export function getAllowedNavigation(rol) {
  if (!rol) return [];
  const permissions = ROLE_PERMISSIONS[rol];
  if (!permissions) return [];
  return permissions;
}
