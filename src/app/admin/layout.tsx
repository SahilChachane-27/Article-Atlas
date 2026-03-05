'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { SidebarProvider, Sidebar, SidebarInset } from '@/components/ui/sidebar';
import { AdminNav } from '@/components/admin-nav';
import { useUser } from '@/firebase';
import { Loader2 } from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useUser();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) {
      return; // Do nothing while loading
    }
    // If not logged in and trying to access a protected page, redirect to login
    if (!user && pathname !== '/admin/login') {
      router.push('/admin/login');
    }
    // If logged in and on the login page, redirect to dashboard
    if (user && pathname === '/admin/login') {
      router.push('/admin/dashboard');
    }
  }, [user, loading, router, pathname]);

  // While loading or redirecting, show a loader to prevent page flicker
  if (loading || (!user && pathname !== '/admin/login') || (user && pathname === '/admin/login')) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  // If we are on the login page (and not logged in), render the page
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  // If logged in and not on the login page, render the admin layout
  return (
    <div className="bg-background">
      <SidebarProvider>
        <Sidebar>
          <AdminNav />
        </Sidebar>
        <SidebarInset>
          <div className="p-4 sm:p-6 lg:p-8">{children}</div>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}
