# Zaptick registration delivery
- [x] Connect saved registrations to Zaptick Lead Hub with secure contact upserts and all form answers.
- [x] Verify payload mapping, failure handling, and successful Zaptick contact delivery.

# On-site registration
- [x] Add a work-status eligibility question first; working visitors continue, while job seekers receive a polite Instagram invitation.
- [x] Convert registration to one-question steps with auto-advancing choice cards and contact details last.
- [x] Verify step navigation, validation, and successful submission.
- [x] Fetch all questions from the existing external registration form.
- [x] Replace external registration links with a validated popup and reliable submission.
- [x] Verify successful submission reaches the thank-you page.

# WhatsApp group schedule
- [x] Switch to the requested group at 3:05 PM IST on Dec 3, 2026, and verify the schedule.

# Site speed
- [x] Reduce photo transfer sizes and defer below-the-fold photos.
- [x] Make first-screen content immediately visible and lighten animation code.
- [x] Remove external font loading delays without changing typefaces.
- [x] Check page metadata and preserve registration and Meta tracking.
- [x] Verify loading, pictures, registration links, and WhatsApp pages.

Published GTmetrix grade must be measured after publishing; local preview measurements are not a GTmetrix score.

# Meta CAPI
- [x] Add consent-gated browser/server events with shared event IDs.
- [x] Add regional consent choices and withdrawal, with consent records.
- [x] Update privacy disclosure and verify tracking and deduplication.
- [ ] Confirm Meta receipt on the published site (requires publishing and Events Manager verification).
# Zaptick key rotation
- [x] Admin leads page at /admin (Google sign-in, admin role).
- [x] Replace revoked ZAPTICK_API_KEY with the new key.
- [ ] Re-send leads that failed while the key was revoked.
