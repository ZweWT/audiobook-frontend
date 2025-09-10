import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const { role, isAdmin, signInAsAdmin, signInAsUser, signOut } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center space-x-8">
              <Link href="/audiobooks" className="text-xl font-bold text-gray-900">
                Audiobook Store
              </Link>
              <Link href="/audiobooks" className="text-gray-600 hover:text-gray-900">
                Browse
              </Link>
              <Link href="/cart" className="text-gray-600 hover:text-gray-900">
                Cart
              </Link>
              <Link href="/library" className="text-gray-600 hover:text-gray-900">
                Library
              </Link>
              {isAdmin && (
                <Link href="/admin/upload" className="text-blue-600 hover:text-blue-800">
                  Admin Upload
                </Link>
              )}
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">Role: {role}</span>
              {role === 'user' ? (
                <button
                  onClick={signInAsAdmin}
                  className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Switch to Admin
                </button>
              ) : (
                <button
                  onClick={signInAsUser}
                  className="px-3 py-1 text-sm bg-gray-600 text-white rounded hover:bg-gray-700"
                >
                  Switch to User
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
