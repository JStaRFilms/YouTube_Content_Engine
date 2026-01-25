## Issue #3: Authentication Setup

**Title:** [Auth] Implement Better Auth with OAuth

**Labels:** `MUS`, `auth`, `FR-100`

**User Story:**
As a user, I want to sign up/login with Google or email, so my projects are private.

**Proposed Solution:**
1. Configure Better Auth
2. Add Google OAuth provider
3. Add email/password option
4. Create auth routes: /login, /signup, /logout

**Acceptance Criteria:**
- [x] Google OAuth login works
- [x] Email/password signup works
- [x] Session persists across refreshes
- [x] Logout clears session
- [x] Protected routes redirect to login
