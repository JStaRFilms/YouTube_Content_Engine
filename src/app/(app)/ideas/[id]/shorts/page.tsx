import { FoundationPage } from '@/components/foundation-page';

type Params = Promise<{ id: string }>;

export default async function ShortsPage({ params }: { params: Params }) {
  const { id } = await params;

  return (
    <FoundationPage
      eyebrow={`Idea ${id} / Phase 3.5`}
      title="Shorts planning route scaffolded"
      description="The six-shorts planning path is available now so the workflow can grow phase by phase without revisiting routing architecture."
      activeLabel="Shorts route live"
    />
  );
}
