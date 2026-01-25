# 🎯 Task: Project Dashboard Implementation

**Objective:** Create the main project dashboard view allowing users to track progress, manage projects, and view their plan usage.
**Priority:** High
**Scope:** Dashboard page, project grid/list view, usage meter, empty states, and project service integration.

---

## 📋 Requirements

### Functional Requirements
- **[REQ-001]** Dashboard must display all projects belonging to the authenticated user.
- **[REQ-002]** Projects must be sorted by "last updated" (most recent first).
- **[REQ-003]** Each project card must show: Title, Niche (optional), Current Phase, Status, Phase Progress %, and Last Updated time.
- **[REQ-004]** Display an empty state with a "Create Project" CTA for users with no projects.
- **[REQ-005]** Display a usage meter showing "X/Y projects used this month" based on the user's plan.
- **[REQ-006]** Clicking a project card must navigate to the project detail view (`/projects/[id]`).
- **[REQ-007]** "New Project" button must be prominently displayed (disabled if limit reached).

### Technical Requirements
- **[TECH-001]** Use Server Components for data fetching (no separate API route needed).
- **[TECH-002]** Implement `src/services/project.service.ts` for database interactions.
- **[TECH-003]** Reuse existing `src/app/(dashboard)/layout.tsx` but verify navigation links.
- **[TECH-004]** Use `date-fns` for "time ago" formatting.

---

## 🏗️ Implementation Plan

### Phase 1: Service Layer
- [ ] Create `src/services/project.service.ts`.
- [ ] Implement `getProjectsForUser(userId)` with sorting.
- [ ] Implement `getProjectCountThisMonth(userId)` for usage limits.
- [ ] Implement `calculatePhaseProgress(phase)` helper.

### Phase 2: Components
- [ ] Create `src/components/features/dashboard/ProjectCard.tsx` (Client Component).
- [ ] Create `src/components/features/dashboard/ProjectGrid.tsx` (Server/Client Component).
- [ ] Create `src/components/features/dashboard/EmptyState.tsx`.
- [ ] Create `src/components/features/dashboard/UsageMeter.tsx`.
- [ ] Create `src/components/features/dashboard/DashboardHeader.tsx`.

### Phase 3: Page Integration
- [ ] Create `src/app/(dashboard)/dashboard/page.tsx`.
- [ ] Integrate authentication check and data fetching.
- [ ] Assemble components into the page layout.

### Phase 4: Testing & Polish
- [ ] Verify sorting order.
- [ ] Verify empty state appearance.
- [ ] Verify usage meter calculation against plan limits.
- [ ] Ensure responsive design (mobile/desktop).

---

## 📁 Files to Create/Modify

| File | Action | Purpose |
|------|--------|---------|
| `src/services/project.service.ts` | Create | Database logic for projects |
| `src/app/(dashboard)/dashboard/page.tsx` | Create | Main dashboard page |
| `src/components/features/dashboard/ProjectCard.tsx` | Create | Individual project display |
| `src/components/features/dashboard/ProjectGrid.tsx` | Create | Grid layout container |
| `src/components/features/dashboard/EmptyState.tsx` | Create | Zero-data state |
| `src/components/features/dashboard/UsageMeter.tsx` | Create | Plan usage visualization |
| `src/components/features/dashboard/DashboardHeader.tsx` | Create | Header with actions |

---

## ✅ Success Criteria

### Code Quality
- [ ] TypeScript compliant (no `any`).
- [ ] Server Components used for initial data fetch.
- [ ] Proper error handling if DB fetch fails.

### Functionality
- [ ] Dashboard loads in < 1s.
- [ ] Clicking a project correctly routes to `/projects/[id]`.
- [ ] Usage meter accurately reflects database count.

---

## 🔗 Dependencies

**Depends on:**
- Issue #2 (Database Schema)
- Issue #3 (Authentication)
- Issue #4 (Subscription - for plan limits)

**Used by:**
- Issue #6 (New Project Creation)

---

## 🚀 Getting Started

1.  **Read** `docs/issues/Issue_5_Project_Dashboard.md` for detailed UI specs and code snippets.
2.  **Start** by implementing `src/services/project.service.ts`.
3.  **Build** the components in `src/components/features/dashboard/`.
4.  **Assemble** the page in `src/app/(dashboard)/dashboard/page.tsx`.
