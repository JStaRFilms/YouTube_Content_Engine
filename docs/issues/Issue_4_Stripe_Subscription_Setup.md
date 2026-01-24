## Issue #4: Stripe Subscription Setup

**Title:** [Payments] Implement Stripe subscription billing

**Labels:** `MUS`, `payments`, `FR-107`

**User Story:**
As a user, I want to subscribe to Pro/Agency plans, so I get more project limits.

**Proposed Solution:**
1. Configure Stripe products/prices
2. Create checkout session endpoint
3. Handle webhooks for subscription events
4. Store subscription status in DB

**Acceptance Criteria:**
- [ ] Stripe checkout redirects work
- [ ] Webhook handles subscription.created
- [ ] Webhook handles subscription.deleted
- [ ] User plan stored in database
- [ ] Settings page shows current plan
