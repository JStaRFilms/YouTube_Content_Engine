## Issue #7: Project Detail View

**Title:** [Projects] Create project detail with phase navigation

**Labels:** `MUS`, `projects`, `FR-103`

**User Story:**
As a user, I want to see all phases of my project, so I can navigate between them.

**Proposed Solution:**
1. Create /projects/[id] route
2. Sidebar with 6 phase cards
3. Main content area for active phase
4. Phase status indicators (pending/active/completed)

**Acceptance Criteria:**
- [x] Project title displayed
- [x] All 6 phases in sidebar
- [x] Clicking phase loads that section
- [x] Current phase highlighted
- [x] Completed phases show checkmark
