import { SidebarProvider, Sidebar, SidebarInset } from '@/components/ui/sidebar';
import { AdminNav } from '@/components/admin-nav';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  // In a real app, you would have an auth check here.
  // For this starter, we assume the user is authenticated.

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
