import { FoundationPage } from '@/components/foundation-page';

type Params = Promise<{ id: string }>;

export default async function Phase1Page({ params }: { params: Params }) {
  const { id } = await params;

  return (
    <FoundationPage
      eyebrow={`Idea ${id} / Phase 1`}
      title="Strategy phase route scaffolded"
      description="The dedicated Phase 1 workspace path is in place for the future 3-source evidence gate and strategy generation flow."
      activeLabel="Phase 1 route live"
    />
  );
}
