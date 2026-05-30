import { FoundationPage } from '@/components/foundation-page';

type Params = Promise<{ id: string }>;

export default async function Phase3Page({ params }: { params: Params }) {
  const { id } = await params;

  return (
    <FoundationPage
      eyebrow={`Idea ${id} / Phase 3`}
      title="Scripting phase route scaffolded"
      description="The scripting workspace route is ready for future implementation of the two-pane editor and retention planning tools shown in the mockups."
      activeLabel="Phase 3 route live"
    />
  );
}
