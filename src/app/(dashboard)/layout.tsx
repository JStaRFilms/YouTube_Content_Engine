import { Sidebar } from '@/components/layout/Sidebar';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="bg-slate-50 min-h-screen flex font-sans text-slate-900">
      <Sidebar />
      <main className="md:ml-64 flex-1 flex flex-col min-h-screen">
        {children}
      </main>
    </div>
  );
}
