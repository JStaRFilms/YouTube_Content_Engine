## Issue #6: New Project Creation

**Title:** [Projects] Create new project flow

**Labels:** `MUS`, `projects`, `FR-001`

**User Story:**
As a creator, I want to start a new project with title and niche, so I can begin the pipeline.

**Proposed Solution:**
1. Create /new route
2. Form: Project title, niche (optional)
3. POST to /api/projects
4. Redirect to project detail

**Acceptance Criteria:**
- [x] Form validates title required
- [x] Project creates in database
- [x] Redirects to /projects/[id]
- [x] Project appears in dashboard
