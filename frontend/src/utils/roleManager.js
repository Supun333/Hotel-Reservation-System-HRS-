// Role-based access management system
export const ROLES = {
  CUSTOMER: 'customer',
  TRAVEL_COMPANY: 'travel-company',
  CLERK: 'clerk',
  MANAGER: 'manager'
};

export const PORTALS = {
  GUEST: 'guest',
  TRAVEL: 'travel-company',
  STAFF: 'clerk',
  MANAGEMENT: 'manager'
};

// Portal configurations with their routes and permissions
export const PORTAL_CONFIG = {
  // [PORTALS.GUEST]: {
  //   name: 'Guest Portal',
  //   route: '/customer',
  //   description: 'Customer reservations and services',
  //   icon: 'Person',
  //   allowedRoles: [ROLES.CUSTOMER, ROLES.MANAGER],
  //   color: 'primary'
  // },
  
  [PORTALS.TRAVEL]: {
    name: 'Travel Portal',
    route: '/travel-company',
    description: 'Travel company management',
    icon: 'Business',
    allowedRoles: [ROLES.TRAVEL_COMPANY, ROLES.MANAGER],
    color: 'secondary'
  },
  [PORTALS.STAFF]: {
    name: 'Staff Portal',
    route: '/clerk',
    description: 'Front desk and operations',
    icon: 'Work',
    allowedRoles: [ROLES.CLERK, ROLES.MANAGER],
    color: 'info'
  },
  [PORTALS.MANAGEMENT]: {
    name: 'Management Portal',
    route: '/manager',
    description: 'Full system administration',
    icon: 'AdminPanelSettings',
    allowedRoles: [ROLES.MANAGER],
    color: 'warning'
  }
};

// Check if user has access to a specific portal
export const hasPortalAccess = (userRole, portal) => {
  if (!userRole || !portal) return false;
  
  // Managers have access to everything
  if (userRole === ROLES.MANAGER) return true;
  
  const portalConfig = PORTAL_CONFIG[portal];
  if (!portalConfig) return false;
  
  return portalConfig.allowedRoles.includes(userRole);
};

// Get all accessible portals for a user
export const getAccessiblePortals = (userRole) => {
  if (!userRole) return [];
  
  return Object.entries(PORTAL_CONFIG)
    .filter(([portal, config]) => hasPortalAccess(userRole, portal))
    .map(([portal, config]) => ({
      portal,
      ...config
    }));
};

// Get default portal for user role
export const getDefaultPortal = (userRole) => {
  switch (userRole) {
    // case ROLES.CUSTOMER:
    //   return PORTALS.GUEST;
    case ROLES.TRAVEL_COMPANY:
      return PORTALS.TRAVEL;
    case ROLES.CLERK:
      return PORTALS.STAFF;
    case ROLES.MANAGER:
      return PORTALS.MANAGEMENT;
    default:
      return PORTALS.GUEST;
  }
};

// Check if user is manager (has full access)
export const isManager = (userRole) => {
  return userRole === ROLES.MANAGER;
};

// Get user capabilities based on role
export const getUserCapabilities = (userRole) => {
  const capabilities = {
    canViewAllPortals: false,
    canSwitchPortals: false,
    canManageUsers: false,
    canViewReports: false,
    canManageSettings: false,
    accessiblePortals: getAccessiblePortals(userRole)
  };

  switch (userRole) {
    case ROLES.MANAGER:
      return {
        ...capabilities,
        canViewAllPortals: true,
        canSwitchPortals: true,
        canManageUsers: true,
        canViewReports: true,
        canManageSettings: true
      };
    case ROLES.CLERK:
      return {
        ...capabilities,
        canViewReports: true
      };
    case ROLES.TRAVEL_COMPANY:
      return {
        ...capabilities,
        canViewReports: true
      };
    default:
      return capabilities;
  }
};

// Portal navigation helper
export const getPortalBreadcrumb = (currentPath) => {
  const portal = Object.values(PORTAL_CONFIG).find(config => 
    currentPath.startsWith(config.route)
  );
  
  return portal ? {
    name: portal.name,
    route: portal.route,
    description: portal.description
  } : null;
};

export default {
  ROLES,
  PORTALS,
  PORTAL_CONFIG,
  hasPortalAccess,
  getAccessiblePortals,
  getDefaultPortal,
  isManager,
  getUserCapabilities,
  getPortalBreadcrumb
};