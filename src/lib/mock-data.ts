export const demoIdeaId = 'demo';

export const appCopy = {
  brand: 'CONTENT ENGINE',
  version: 'v1.0.0',
  channelName: 'JStaRFilms Dev',
  subscribers: '12.4k subscribers',
  channelInitial: 'J',
};

export const pageStates = {
  empty: {
    title: 'No active video projects found',
    description:
      'Submit an initial topic hypothesis to begin strategic validation and launch the grounded AI pipeline.',
    cta: 'Create First Video Idea',
    href: '/dashboard',
  },
  loading: {
    title: 'Grounded Strategist running...',
    description: 'Evaluating 3-Source model (ID: #trends-4092)',
  },
  error: {
    title: 'Third-Party Scraper Rate Limited',
    description:
      'The Google Trends crawler adapter has hit rate limits from your local IP pool. Scraping has been aborted to prevent token invalidation.',
  },
};

export const primaryNav = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: `/ideas/${demoIdeaId}`, label: 'Idea Workspace' },
  { href: '/intake', label: 'Evidence Intake' },
  { href: '/jobs', label: 'Ingestion Jobs' },
  { href: '/settings', label: 'Settings' },
];

export const phaseLinks = {
  workspace: `/ideas/${demoIdeaId}`,
  phase1: `/ideas/${demoIdeaId}/phase-1`,
  phase2: `/ideas/${demoIdeaId}/phase-2`,
  phase3: `/ideas/${demoIdeaId}/phase-3`,
  shorts: `/ideas/${demoIdeaId}/shorts`,
  phase4: `/ideas/${demoIdeaId}/phase-4`,
  phase5: `/ideas/${demoIdeaId}/phase-5`,
};

export const routeMeta = {
  dashboard: { title: 'Creator Control Desk', section: 'JStaRFilms Dev' },
  profile: { title: 'Bedrock Strategic Profile', section: 'JStaRFilms Dev' },
  intake: { title: 'Unified Grounding Intake', section: 'Ingestion Panel' },
  jobs: { title: 'Ingestion Scraper Jobs', section: 'Console Monitor' },
  settings: { title: 'System Credentials & Settings', section: 'Vault Setup' },
};
