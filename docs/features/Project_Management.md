# Project Management

## Overview
The Project Management feature encompasses the core workflow for creators to manage their video projects. This includes the main Dashboard for viewing existing projects and the New Project Wizard for initializing new content pipelines.

## Architecture
- **Service:** `src/lib/services/project.service.ts`
- **Pages:**
    - Dashboard: `src/app/(dashboard)/dashboard/page.tsx`
    - New Project: `src/app/(wizard)/new/page.tsx`
    - Project Layout: `src/app/(project)/projects/[id]/layout.tsx`
- **Database Model:** `Project`

## Key Components

### Dashboard (`DashboardPage`)
The entry point for authenticated users. It displays:
- **Stats Overview:** Total videos, active projects, and efficiency metrics.
- **Recent Projects Table:** A list of projects sorted by `updatedAt` (descending), showing status and current phase.
- **Action:** "New Project" button to launch the wizard.

### New Project Wizard (`ProjectWizard`)
A multi-step form to initialize a project:
1.  **Topic Input:** Captures title, niche, and seed keywords.
2.  **Validation:** Uses Zod (`ProjectCreateSchema`) to ensure data integrity.
3.  **Creation:** Calls `createProject` service to generate a database record with `DRAFT` status.

### Project Service (`project.service.ts`)
Handles database interactions:
- `createProject(userId, data)`: Creates a new project record.
- `getProjects(userId)`: Fetches all projects for a user.

## Data Flow
```mermaid
flowchart LR
    User -->|Clicks New Project| Wizard
    Wizard -->|Submits Data| API[/api/projects/]
    API -->|Calls| Service[project.service.ts]
    Service -->|Writes| DB[(PostgreSQL)]
    DB -->|Returns Project| Service
    Service -->|Redirects| StrategyView[Strategy Phase]
```

## Configuration
N/A
