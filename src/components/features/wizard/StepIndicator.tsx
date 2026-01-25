import { cn } from "@/lib/utils";

interface StepIndicatorProps {
  currentStep: number;
}

export function StepIndicator({ currentStep }: StepIndicatorProps) {
  const steps = [
    { number: 1, label: "Topic" },
    { number: 2, label: "Details" },
    { number: 3, label: "Context" },
  ];

  return (
    <div className="flex items-center justify-center gap-4 mb-12">
      {steps.map((step, index) => (
        <div key={step.number} className="flex items-center">
          <div className="flex items-center gap-2">
            <div
              className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-colors",
                currentStep === step.number
                  ? "bg-primary text-white"
                  : currentStep > step.number
                  ? "bg-primary/20 text-primary"
                  : "bg-transparent border-2 border-muted text-muted-foreground"
              )}
            >
              {step.number}
            </div>
            <span
              className={cn(
                "font-medium transition-colors",
                currentStep === step.number || currentStep > step.number
                  ? "text-foreground"
                  : "text-muted-foreground opacity-50"
              )}
            >
              {step.label}
            </span>
          </div>
          {index < steps.length - 1 && (
            <div className="w-16 h-0.5 bg-muted mx-4" />
          )}
        </div>
      ))}
    </div>
  );
}
