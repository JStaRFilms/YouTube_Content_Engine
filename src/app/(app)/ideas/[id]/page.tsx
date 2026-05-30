import { FoundationPage } from '@/components/foundation-page';

type Params = Promise<{ id: string }>;

export default async function IdeaWorkspacePage({ params }: { params: Params }) {
  const { id } = await params;

  return (
    <FoundationPage
      eyebrow={`Idea Workspace / ${id}`}
      title="Single-idea workspace shell is ready"
      description="The idea cockpit route now exists with shared layout, route discoverability, and tokenized styling so the detailed evidence, artifacts, and phase tracker UI can be implemented next."
      activeLabel="Idea workspace route live"
    />
  );
}
