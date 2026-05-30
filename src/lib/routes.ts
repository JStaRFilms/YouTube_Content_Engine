export type AppRoute = {
  href: string;
  label: string;
  shortLabel: string;
  description: string;
  group: 'core' | 'phases' | 'system';
  status?: 'Ready for build-out' | 'Foundation only';
};

export const appRoutes: AppRoute[] = [
  { href: '/onboarding', label: 'Onboarding', shortLabel: 'Onboarding', description: 'Channel setup wizard and bedrock capture.', group: 'core' },
  { href: '/dashboard', label: 'Dashboard', shortLabel: 'Dashboard', description: 'Creator command center and pipeline overview.', group: 'core' },
  { href: '/profile', label: 'Channel Profile', shortLabel: 'Profile', description: 'Strategy bedrock, performance, and docs registry.', group: 'core' },
  { href: '/ideas/demo', label: 'Idea Workspace', shortLabel: 'Idea Workspace', description: 'Single-idea cockpit with evidence and artifacts.', group: 'core' },
  { href: '/intake', label: 'Evidence Intake', shortLabel: 'Intake', description: 'Manual research intake and adapter entry point.', group: 'core' },
  { href: '/ideas/demo/phase-1', label: 'Phase 1: Strategy', shortLabel: 'Phase 1', description: '3-source evidence gate and strategy output.', group: 'phases' },
  { href: '/ideas/demo/phase-2', label: 'Phase 2: Packaging', shortLabel: 'Phase 2', description: 'Title and thumbnail packaging workspace.', group: 'phases' },
  { href: '/ideas/demo/phase-3', label: 'Phase 3: Scripting', shortLabel: 'Phase 3', description: 'Retention-first scripting workspace.', group: 'phases' },
  { href: '/ideas/demo/shorts', label: 'Phase 3.5: Shorts', shortLabel: 'Shorts', description: 'Six-shorts planning board.', group: 'phases' },
  { href: '/ideas/demo/phase-4', label: 'Phase 4: Production', shortLabel: 'Phase 4', description: 'Production checklist and asset plan.', group: 'phases' },
  { href: '/ideas/demo/phase-5', label: 'Phase 5: Repurposing', shortLabel: 'Phase 5', description: 'Repurposing and export workspace.', group: 'phases' },
  { href: '/jobs', label: 'Jobs', shortLabel: 'Jobs', description: 'Background task console and logs.', group: 'system' },
  { href: '/settings', label: 'Settings', shortLabel: 'Settings', description: 'Credentials, adapters, and workflow settings.', group: 'system' },
];

export const primaryNav = [
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/ideas/demo', label: 'Idea Workspace' },
  { href: '/intake', label: 'Evidence Intake' },
  { href: '/jobs', label: 'Ingestion Jobs' },
  { href: '/settings', label: 'Settings' },
];
