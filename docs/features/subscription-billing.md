# Paystack Subscription Billing

## Overview
Implements subscription billing using Paystack. Users can upgrade to "Pro" or "Agency" plans to unlock higher usage limits. The system handles plan creation, payment initialization, on-page verification, and webhook processing for subscription status updates.

## Architecture
- **Service:** `src/lib/paystack.ts`
  - Handles API requests to Paystack using a custom lightweight `fetch` client (replacing `paystack-api`).
  - Hardcoded plan details (Pro: ₦5,000, Agency: ₦15,000).
  - Automatically creates plans in Paystack if they don't exist.
- **API Routes:**
  - `src/app/api/payments/initialize/route.ts`: Starts the transaction.
  - `src/app/api/payments/cancel/route.ts`: Cancels subscriptions (handles both Paystack API and local DB updates).
  - `src/app/api/webhooks/paystack/route.ts`: Listens for `subscription.create` and `subscription.disable`.
- **Pages:**
  - `src/app/(dashboard)/settings/billing/page.tsx`: Handles UI display and **direct transaction verification**.
  - `src/app/(marketing)/pricing/page.tsx`: Displays pricing tiers and initiates upgrades.

## Key Components

### Paystack Client (`src/lib/paystack.ts`)
A lightweight wrapper around `fetch` to interact with Paystack API. It replaces the `paystack-api` library which had compatibility issues ("mitt is not a function").
- `getPlanCode(planType)`: Checks if a plan exists in Paystack (by name and amount); creates it if missing.
- `transaction.verify(reference)`: Verifies payment status directly from the frontend callback.
- `transaction.initialize(payload)`: Starts the checkout flow.

### Payment Initialization & Verification
1. **Init:** The endpoint dynamically determines the callback URL using the request origin (`req.url`), ensuring compatibility across Localhost, Ngrok, and Production.
2. **Verify:** Upon redirect back to `/settings/billing?trxref=...`, the page server-side code immediately verifies the transaction with Paystack and updates the database. This ensures the UI reflects the new plan instantly, without waiting for webhooks.

### Cancellation Logic
The cancellation endpoint (`/api/payments/cancel`) is robust against Paystack errors:
- If the subscription code is standard (`SUB_...`), it attempts to disable it on Paystack.
- If Paystack returns "not found" or "already inactive", it gracefully catches the error.
- Always updates the local database to `CANCELLED` to ensure the user is not stuck.

## Configuration
| Setting | Value | Description |
|---------|-------|-------------|
| Currency | NGN | Hardcoded due to Paystack account limitations (USD not supported). |
| Pro Plan | ₦5,000 | Hardcoded amount (500,000 kobo). |
| Agency Plan | ₦15,000 | Hardcoded amount (1,500,000 kobo). |

## Hotfixes / Changelog

### Fix 2026-01-25: Cancellation Robustness
- **Problem:** Users couldn't cancel if the subscription was already inactive on Paystack or had a fallback code.
- **Solution:** Added error swallowing for "not found" Paystack errors and allowed local-only cancellation for fallback codes.

### Fix 2026-01-25: Instant UI Updates
- **Problem:** UI remained on "Free" after payment because session was stale and webhooks were slow/missing on localhost.
- **Solution:** Implemented server-side transaction verification on the Billing page load to instantly update the DB and UI.

### Fix 2026-01-25: Currency & Redirect
- **Problem:** Paystack rejected "USD" currency; Redirect URL was hardcoded to localhost.
- **Solution:** Switched to NGN (hardcoded) and made redirect URL dynamic based on request origin.

### Fix 2026-01-25: Library Replacement
- **Problem:** `paystack-api` threw "mitt is not a function" due to ESM/CommonJS mismatch.
- **Solution:** Replaced with a custom `fetch` implementation in `src/lib/paystack.ts`.
