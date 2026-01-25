'use client';

import { useWizard } from '@/components/features/wizard/WizardProvider';
import { TopicInputStep } from '@/components/features/wizard/steps/TopicInputStep';

function WizardContent() {
  const { state } = useWizard();

  switch (state.currentStep) {
    case 1:
      return <TopicInputStep />;
    default:
      return (
        <div className="p-8 text-center border rounded-lg bg-muted/50">
          <p className="text-lg font-medium">Step {state.currentStep} coming soon...</p>
          <p className="text-sm text-muted-foreground">Implemented: FR-001 (Step 1)</p>
        </div>
      );
  }
}

export default function NewProjectPage() {
  return <WizardContent />;
}
