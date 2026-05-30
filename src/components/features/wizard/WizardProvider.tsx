'use client';

import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { WizardState, WizardAction, WizardData } from '@/types/wizard';

const initialState: WizardState = {
  currentStep: 1,
  data: {},
};

function wizardReducer(state: WizardState, action: WizardAction): WizardState {
  switch (action.type) {
    case 'NEXT_STEP':
      return { ...state, currentStep: state.currentStep + 1 };
    case 'PREV_STEP':
      return { ...state, currentStep: Math.max(1, state.currentStep - 1) };
    case 'SET_STEP':
      return { ...state, currentStep: action.payload };
    case 'UPDATE_DATA':
      return { ...state, data: { ...state.data, ...action.payload } };
    default:
      return state;
  }
}

interface WizardContextType {
  state: WizardState;
  nextStep: () => void;
  prevStep: () => void;
  setStep: (step: number) => void;
  updateData: (data: Partial<WizardData>) => void;
}

const WizardContext = createContext<WizardContextType | undefined>(undefined);

export function WizardProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(wizardReducer, initialState);

  const nextStep = () => dispatch({ type: 'NEXT_STEP' });
  const prevStep = () => dispatch({ type: 'PREV_STEP' });
  const setStep = (step: number) => dispatch({ type: 'SET_STEP', payload: step });
  const updateData = (data: Partial<WizardData>) => dispatch({ type: 'UPDATE_DATA', payload: data });

  return (
    <WizardContext.Provider value={{ state, nextStep, prevStep, setStep, updateData }}>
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
