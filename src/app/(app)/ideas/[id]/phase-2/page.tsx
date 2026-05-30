import { FoundationPage } from '@/components/foundation-page';

type Params = Promise<{ id: string }>;

export default async function Phase2Page({ params }: { params: Params }) {
  const { id } = await params;

  return (
    <FoundationPage
      eyebrow={`Idea ${id} / Phase 2`}
      title="Packaging phase route scaffolded"
      description="The title and thumbnail packaging route exists and shares the approved design foundation without prematurely implementing production UI details."
      activeLabel="Phase 2 route live"
    />
  );
}
