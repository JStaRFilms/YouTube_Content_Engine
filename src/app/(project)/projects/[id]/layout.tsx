import { PhaseNavigation } from "@/components/features/phases/PhaseNavigation";

export default async function ProjectLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  
  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <PhaseNavigation projectId={id} />
      <main className="flex-1 overflow-y-auto bg-background p-8">
        {children}
      </main>
    </div>
  );
}
