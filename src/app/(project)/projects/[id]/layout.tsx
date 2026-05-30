import { ProjectSidebar } from '@/components/layout/ProjectSidebar';
import { use } from 'react';

export default function ProjectLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  
  return (
    <div className="bg-slate-50 min-h-screen flex font-sans text-slate-900">
      <ProjectSidebar projectId={id} />
      <main className="ml-20 lg:ml-64 flex-1 flex flex-col min-h-screen">
        {children}
      </main>
    </div>
  );
}
