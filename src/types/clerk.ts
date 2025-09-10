// Use the client-side user type which is what useUser() returns
type ClerkUser = {
  publicMetadata?: {
    role?: string;
  };
  [key: string]: any;
};

// Extend Clerk's user types to include our custom metadata
declare global {
  interface CustomJwtSessionClaims {
    publicMetadata: {
      role?: "admin" | "user";
    };
  }
}

export interface ClerkUserWithMetadata extends ClerkUser {
  publicMetadata: {
    role?: "admin" | "user";
  };
}

// Type guard to check if user has valid role
export function isValidUserRole(role: unknown): role is "admin" | "user" {
  return typeof role === "string" && ["admin", "user"].includes(role);
}

// Helper to safely get user role
export function getUserRole(
  user: ClerkUser | null | undefined,
): "admin" | "user" | null {
  if (!user?.publicMetadata?.role) {
    return null;
  }

  const role = user.publicMetadata.role;
  return isValidUserRole(role) ? role : null;
}

// Helper to check if user is admin
export function isAdmin(user: ClerkUser | null | undefined): boolean {
  return getUserRole(user) === "admin";
}

// Helper to check if user is regular user
export function isRegularUser(user: ClerkUser | null | undefined): boolean {
  return getUserRole(user) === "user";
}

// Type-safe role checker hook return type
export interface UserRoleInfo {
  role: "admin" | "user" | null;
  isAdmin: boolean;
  isUser: boolean;
  isLoaded: boolean;
}
