import { WizardProvider } from '@/components/features/wizard/WizardProvider';

export default function NewProjectLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="container max-w-4xl py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Create New Project</h1>
        <p className="text-muted-foreground">
          Follow the steps to go from idea to full production plan.
        </p>
      </div>
      <WizardProvider>
        {children}
      </WizardProvider>
    </div>
  );
}
