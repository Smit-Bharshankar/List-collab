/**
 * Check if user is the owner of a list
 */
export const isOwner = (list, userId) => {
  return list?.ownerId === userId;
};

/**
 * Check if user is a collaborator on a list
 */
export const isCollaborator = (list, userId) => {
  return list?.collaborators?.includes(userId);
};

/**
 * Get user's role on a list
 * @returns {string} 'owner' | 'editor' | 'viewer' | null
 */
export const getUserRole = (list, userId) => {
  if (isOwner(list, userId)) return 'owner';

  if (!list?.roleMap) return null;

  try {
    const roleMap = typeof list.roleMap === 'string'
      ? JSON.parse(list.roleMap)
      : list.roleMap;

    return roleMap[userId] || null;
  } catch (error) {
    console.error('Error parsing roleMap:', error);
    return null;
  }
};

/**
 * Check if user can edit a list
 */
export const canEdit = (list, userId) => {
  const role = getUserRole(list, userId);
  return role === 'owner' || role === 'editor';
};

/**
 * Check if user can view a list
 */
export const canView = (list, userId) => {
  // Public lists can be viewed by anyone
  if (list?.isPublic) return true;

  // Owner and collaborators can view
  return isOwner(list, userId) || isCollaborator(list, userId);
};

/**
 * Check if user can delete a list
 */
export const canDelete = (list, userId) => {
  return isOwner(list, userId);
};

/**
 * Check if user can manage collaborators (add/remove)
 */
export const canManageCollaborators = (list, userId) => {
  return isOwner(list, userId);
};

/**
 * Get all collaborators with their roles
 * @returns {Array<{userId: string, role: string}>}
 */
export const getCollaboratorsWithRoles = (list) => {
  if (!list?.collaborators || list.collaborators.length === 0) {
    return [];
  }

  try {
    const roleMap = typeof list.roleMap === 'string'
      ? JSON.parse(list.roleMap)
      : list.roleMap || {};

    return list.collaborators.map(userId => ({
      userId,
      role: roleMap[userId] || 'viewer',
    }));
  } catch (error) {
    console.error('Error getting collaborators:', error);
    return [];
  }
};
