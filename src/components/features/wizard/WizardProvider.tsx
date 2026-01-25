'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import { WizardState, TopicInputValues } from '@/types/wizard';

interface WizardContextType {
  state: WizardState;
  updateData: (data: Partial<TopicInputValues>) => void;
  nextStep: () => void;
  prevStep: () => void;
}

const WizardContext = createContext<WizardContextType | undefined>(undefined);

export function WizardProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<WizardState>({
    currentStep: 1,
    data: {
      seedIdeas: [{ value: '' }, { value: '' }, { value: '' }], // Initial empty state
    },
  });

  const updateData = (newData: Partial<TopicInputValues>) => {
    setState((prev) => ({
      ...prev,
      data: { ...prev.data, ...newData },
    }));
  };

  const nextStep = () => {
    setState((prev) => ({ ...prev, currentStep: prev.currentStep + 1 }));
  };

  const prevStep = () => {
    setState((prev) => ({ ...prev, currentStep: Math.max(1, prev.currentStep - 1) }));
  };

  return (
    <WizardContext.Provider value={{ state, updateData, nextStep, prevStep }}>
      {children}
    </WizardContext.Provider>
  );
}

export function useWizard() {
  const context = useContext(WizardContext);
  if (context === undefined) {
    throw new Error('useWizard must be used within a WizardProvider');
  }
  return context;
}
