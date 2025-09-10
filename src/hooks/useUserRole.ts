import { useUser } from "@clerk/nextjs";
import {
  getUserRole,
  isAdmin,
  isRegularUser,
  type UserRoleInfo,
} from "@/types/clerk";
import { USER_ROLES } from "@/constants";

/**
 * Custom hook for type-safe user role management
 * Provides safe access to user role information with loading states
 */
export function useUserRole(): UserRoleInfo {
  const { user, isLoaded } = useUser();

  const role = getUserRole(user);
  const isAdminUser = isAdmin(user);
  const isRegularUserRole = isRegularUser(user);

  return {
    role,
    isAdmin: isAdminUser,
    isUser: isRegularUserRole,
    isLoaded,
  };
}

/**
 * Hook to check if current user has admin privileges
 * Returns loading state to prevent flash of incorrect content
 */
export function useIsAdmin(): { isAdmin: boolean; isLoaded: boolean } {
  const { isAdmin, isLoaded } = useUserRole();

  return {
    isAdmin,
    isLoaded,
  };
}

/**
 * Hook to get the appropriate redirect path after login
 * based on user role
 */
export function useLoginRedirectPath(): string | null {
  const { role, isLoaded } = useUserRole();

  if (!isLoaded) {
    return null;
  }

  if (role === USER_ROLES.ADMIN) {
    return "/admin/dashboard";
  }

  return "/browse";
}

/**
 * Hook to check if user can access admin routes
 * Includes loading state to prevent unauthorized access
 */
export function useCanAccessAdmin(): {
  canAccess: boolean;
  isLoaded: boolean;
  shouldRedirect: boolean;
} {
  const { isAdmin, isLoaded } = useUserRole();
  const { isSignedIn } = useUser();

  return {
    canAccess: isLoaded && Boolean(isSignedIn) && isAdmin,
    isLoaded,
    shouldRedirect: isLoaded && (!Boolean(isSignedIn) || !isAdmin),
  };
}

/**
 * Hook to safely access user role with fallback
 * Useful for conditional rendering based on role
 */
export function useRoleBasedAccess() {
  const { role, isAdmin, isUser, isLoaded } = useUserRole();
  const { isSignedIn } = useUser();

  const hasRole = (requiredRole: "admin" | "user"): boolean => {
    if (!isLoaded || !Boolean(isSignedIn)) return false;
    return role === requiredRole;
  };

  const hasAnyRole = (roles: ("admin" | "user")[]): boolean => {
    if (!isLoaded || !Boolean(isSignedIn)) return false;
    return role !== null && roles.includes(role);
  };

  return {
    role,
    isAdmin,
    isUser,
    isLoaded,
    isSignedIn: Boolean(isSignedIn),
    hasRole,
    hasAnyRole,
    canAccessAdmin: isLoaded && Boolean(isSignedIn) && isAdmin,
    canAccessUser: isLoaded && Boolean(isSignedIn) && (isAdmin || isUser),
  };
}
