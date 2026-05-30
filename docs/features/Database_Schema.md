# Database Schema

## Overview
The application uses a relational database model managed by Prisma ORM. It currently supports PostgreSQL (production) and allows for SQLite (local dev) if needed, though Postgres is the default.

## Architecture
- **File:** `prisma/schema.prisma`
- **Client:** `src/lib/db.ts` (Prisma Client singleton)

## Models

### User
Represents a registered user of the SaaS.
- `id`: Unique identifier (CUID).
- `email`: User's email address.
- `projects`: Relation to owned projects.
- `subscription`: Relation to subscription details.

### Project
The core entity representing a video production pipeline.
- `status`: Enum (`DRAFT`, `IN_PROGRESS`, `COMPLETED`, `ARCHIVED`).
- `currentPhase`: Enum tracking progress (`STRATEGY`, `PACKAGING`, etc.).
- `*_Output`: JSON fields storing the AI-generated content for each phase (e.g., `strategyOutput`, `scriptingOutput`).

### Subscription
Manages billing state via Paystack/Stripe.
- `plan`: Enum (`FREE`, `PRO`, `AGENCY`).
- `currentPeriodEnd`: Expiry date for access control.

## Enums
| Enum | Values |
|------|--------|
| `Plan` | `FREE`, `PRO`, `AGENCY` |
| `ProjectStatus` | `DRAFT`, `IN_PROGRESS`, `COMPLETED`, `ARCHIVED` |
| `Phase` | `STRATEGY`, `PACKAGING`, `SCRIPTING`, `SHORTS`, `PRODUCTION`, `DISTRIBUTION` |
