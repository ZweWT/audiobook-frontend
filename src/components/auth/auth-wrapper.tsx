'use client';

import { useUser } from '@clerk/nextjs';
import { ReactNode } from 'react';
import { redirect } from 'next/navigation';

interface AuthWrapperProps {
  children: ReactNode;
  requireAuth?: boolean;
  requireRole?: 'admin' | 'user';
  fallback?: ReactNode;
}

export function AuthWrapper({ 
  children, 
  requireAuth = true, 
  requireRole,
  fallback 
}: AuthWrapperProps) {
  const { isLoaded, isSignedIn, user } = useUser();

  // Show loading state while Clerk loads
  if (!isLoaded) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Check if authentication is required
  if (requireAuth && !isSignedIn) {
    redirect('/');
  }

  // Check role-based access
  if (requireRole && isSignedIn) {
    const userRole = user?.publicMetadata?.role as string;
    
    if (userRole !== requireRole) {
      if (requireRole === 'admin') {
        redirect('/browse');
      } else {
        redirect('/');
      }
    }
  }

  // If all checks pass, render children
  if (!requireAuth || (requireAuth && isSignedIn)) {
    // If role is required, check it
    if (requireRole && isSignedIn) {
      const userRole = user?.publicMetadata?.role as string;
      if (userRole === requireRole) {
        return <>{children}</>;
      }
    } else if (!requireRole) {
      return <>{children}</>;
    }
  }

  // Return fallback if provided
  return fallback ? <>{fallback}</> : null;
}
