import { ReactNode } from 'react';

interface AdminLayoutProps {
  children: ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  return (
    <div className="min-h-screen bg-background">
      <div className="border-b">
        <div className="container mx-auto px-4 py-4">
          <h2 className="text-lg font-semibold text-primary">Admin Panel</h2>
        </div>
      </div>
      <main>{children}</main>
    </div>
  );
}
