"use client";

import Link from 'next/link';
import { useState } from 'react';
import { 
  SignInButton, 
  SignUpButton, 
  UserButton, 
  SignedIn, 
  SignedOut, 
  useUser 
} from '@clerk/nextjs';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user } = useUser();
  
  // Check if user has admin role (you can customize this logic)
  const isAdmin = user?.publicMetadata?.role === 'admin';

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center space-x-8">
              <Link href="/" className="text-xl font-bold text-gray-900">
                Audiobook Store
              </Link>
              <div className="hidden md:flex space-x-6">
                <Link href="/audiobooks" className="text-gray-600 hover:text-gray-900">
                  Browse
                </Link>
                <SignedIn>
                  <Link href="/cart" className="text-gray-600 hover:text-gray-900">
                    Cart
                  </Link>
                  <Link href="/library" className="text-gray-600 hover:text-gray-900">
                    Library
                  </Link>
                  {isAdmin && (
                    <>
                      <Link href="/admin/dashboard" className="text-blue-600 hover:text-blue-800">
                        Admin Dashboard
                      </Link>
                      <Link href="/admin/upload" className="text-blue-600 hover:text-blue-800">
                        Upload
                      </Link>
                    </>
                  )}
                </SignedIn>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <SignedOut>
                <SignInButton mode="modal">
                  <button className="px-4 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700">
                    Sign In
                  </button>
                </SignInButton>
                <SignUpButton mode="modal">
                  <button className="px-4 py-2 text-sm bg-gray-600 text-white rounded hover:bg-gray-700">
                    Sign Up
                  </button>
                </SignUpButton>
              </SignedOut>
              
              <SignedIn>
                <span className="hidden sm:block text-sm text-gray-600">
                  {isAdmin ? 'Admin' : 'User'}
                </span>
                <UserButton 
                  appearance={{
                    elements: {
                      avatarBox: "w-10 h-10"
                    }
                  }}
                />
              </SignedIn>
              
              {/* Mobile menu button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="md:hidden p-2 text-gray-600 hover:text-gray-900"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                        d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
          
          {/* Mobile menu */}
          {mobileMenuOpen && (
            <div className="md:hidden border-t border-gray-200 py-2">
              <div className="flex flex-col space-y-2">
                <Link href="/audiobooks" className="px-4 py-2 text-gray-600 hover:text-gray-900">
                  Browse
                </Link>
                <SignedIn>
                  <Link href="/cart" className="px-4 py-2 text-gray-600 hover:text-gray-900">
                    Cart
                  </Link>
                  <Link href="/library" className="px-4 py-2 text-gray-600 hover:text-gray-900">
                    Library
                  </Link>
                  {isAdmin && (
                    <>
                      <Link href="/admin/dashboard" className="px-4 py-2 text-blue-600 hover:text-blue-800">
                        Admin Dashboard
                      </Link>
                      <Link href="/admin/upload" className="px-4 py-2 text-blue-600 hover:text-blue-800">
                        Upload
                      </Link>
                    </>
                  )}
                </SignedIn>
              </div>
            </div>
          )}
        </div>
      </nav>
      
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
