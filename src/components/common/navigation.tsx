"use client";

import Link from "next/link";
import { useUser, SignInButton, UserButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { ShoppingCart, User, Settings } from "lucide-react";
import { useUserRole } from "@/hooks/useUserRole";
import { ROUTES } from "@/constants";

export function Navigation() {
  const { isSignedIn } = useUser();
  const { isAdmin, isLoaded } = useUserRole();

  return (
    <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 py-4">
        <nav className="flex items-center justify-between">
          {/* Logo/Brand */}
          <Link href={ROUTES.HOME} className="text-xl font-bold">
            AudioBook Platform
          </Link>

          {/* Main Navigation */}
          <div className="flex items-center space-x-6">
            <Link
              href={ROUTES.BROWSE}
              className="text-sm font-medium hover:text-primary transition-colors"
            >
              Browse
            </Link>

            {isSignedIn && (
              <>
                <Link
                  href={ROUTES.CART}
                  className="flex items-center space-x-1 text-sm font-medium hover:text-primary transition-colors"
                >
                  <ShoppingCart size={16} />
                  <span>Cart</span>
                </Link>

                <Link
                  href={ROUTES.PROFILE}
                  className="flex items-center space-x-1 text-sm font-medium hover:text-primary transition-colors"
                >
                  <User size={16} />
                  <span>Profile</span>
                </Link>

                {isLoaded && isAdmin && (
                  <Link
                    href={ROUTES.ADMIN.DASHBOARD}
                    className="flex items-center space-x-1 text-sm font-medium hover:text-primary transition-colors"
                  >
                    <Settings size={16} />
                    <span>Admin</span>
                  </Link>
                )}
              </>
            )}
          </div>

          {/* Auth Section */}
          <div className="flex items-center space-x-4">
            {isSignedIn ? (
              <UserButton afterSignOutUrl={ROUTES.HOME} />
            ) : (
              <SignInButton mode="modal">
                <Button variant="outline" size="sm">
                  Sign In
                </Button>
              </SignInButton>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
