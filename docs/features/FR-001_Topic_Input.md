# Feature Blueprint: FR-001 Topic Input & Niche Definition

## Goal
Implement the first step of the Project Wizard where users define their niche and provide topic ideas.

## Requirements (MUS)
- Input Niche (Text)
- Input Past Video Topics (Text/List)
- Input 3-5 Seed Ideas (Text/List)
- Validation (Required fields)

## Components
### Server
- `src/app/(dashboard)/new/page.tsx`: Main Wizard entry point (checks auth, renders client wrapper).

### Client
- `src/components/features/wizard/WizardProvider.tsx`: Context to manage wizard state across steps.
- `src/components/features/wizard/steps/TopicInputStep.tsx`: The form component.
- `src/app/(dashboard)/new/layout.tsx`: Wizard layout.

## Data & Logic
### Schema (`src/types/wizard.ts`)
```typescript
export const TopicInputSchema = z.object({
  niche: z.string().min(3, "Niche must be at least 3 characters"),
  pastTopics: z.string().optional(), // Or array of strings
  seedIdeas: z.array(z.string().min(5)).min(3, "Provide at least 3 ideas").max(5),
});
```

## Implementation Steps
1.  **Setup Wizard Context**: Create `WizardContext` to hold project data as user moves through steps.
2.  **Create Schema**: Define Zod schema for Step 1.
3.  **Build UI**: Implement `TopicInputStep` using shadcn `Form`, `Input`, `Textarea`.
4.  **Integrate**: Add to `new/page.tsx` and ensure state persists (basic local storage or just memory for now).
