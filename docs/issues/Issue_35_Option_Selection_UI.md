## Issue #35: Option Selection UI

**Title:** [UX] Create radio selection for generated options

**Labels:** `MUS`, `ux`, `FR-105`

---

### User Story
As a user, I want to pick from generated options, so I have control over output.

### Selection Patterns
- **Radio cards**: For titles (pick one)
- **Checkbox cards**: For thumbnails (pick favorites)
- **Segmented tabs**: For hook steps

### Component: SelectableCard

```tsx
interface SelectableCardProps {
  selected: boolean;
  onSelect: () => void;
  children: ReactNode;
  variant: 'radio' | 'checkbox';
}
```

### Features
- Visual selection state (border, background)
- "Regenerate" button per section
- Batch actions ("Select all", "Clear")

### Acceptance Criteria
- [ ] Radio selection for single-choice
- [ ] Checkbox for multi-choice
- [ ] Clear selected state visually
- [ ] Regenerate refreshes options
