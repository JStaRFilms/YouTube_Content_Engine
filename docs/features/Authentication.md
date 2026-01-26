# Authentication

## Overview
Manages user identity, secure access, and session persistence. The system uses a dual-strategy approach with a dedicated Login UI and backend integration via Better Auth (planned).

## Architecture
- **Page:** `src/app/(auth)/login/page.tsx`
- **Layout:** `src/app/(auth)/layout.tsx`
- **Dependencies:** `better-auth`, `lucide-react` (icons)

## Key Components

### Login Page (`LoginPage`)
A clean, focused UI for user sign-in.
- **Social Auth:** Buttons for Google and GitHub authentication.
- **Email Auth:** Standard email/password form.
- **Design:** Uses a split layout or centered card (current implementation) with visual branding.

### Auth Layout (`AuthLayout`)
Provides a distracting-free environment (blank slate background) for authentication pages, distinct from the main dashboard layout.

## Configuration
(Planned configuration for Better Auth)
| Setting | Type | Default | Description |
|---------|------|---------|-------------|
| `BETTER_AUTH_SECRET` | String | - | Secret key for session encryption |
| `GOOGLE_CLIENT_ID` | String | - | Google OAuth Client ID |
| `GOOGLE_CLIENT_SECRET` | String | - | Google OAuth Client Secret |
