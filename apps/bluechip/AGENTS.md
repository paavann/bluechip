# Project rules

- Landing-page animations use `m` under the root `LazyMotion`/`MotionConfig` providers with DOM animation features to keep the animation bundle small and honor reduced motion.
- First-screen copy and registration controls must render visibly in server HTML; do not gate them on JavaScript entrance animations.
- Serve the existing display and body typefaces as locally bundled WOFF2 files with font-display swap to avoid third-party font request chains.
- Use optimized WebP portraits with intrinsic dimensions, lazy loading, and asynchronous decoding below the fold; retain original source media for future edits.
- Do not prerender the landing or WhatsApp pages because their session dates and group links depend on the current time.
- Centralize browser Pixel and server CAPI in AdvertisingTracking with no consent UI (India-only campaigns); gate both on region (block consent-required/unknown regions) and GPC, and use one shared UUID per event; Lead fires only via trackLead() after a successful registration submission, never on page loads.
- Keep provider credentials inside server handlers; never log raw provider payloads.
- All landing registration CTAs use the shared RegistrationProvider popup; validate with the shared Zod schema and persist through a write-only server function before navigating to /thank-you, so failed submissions never appear confirmed.
- Registration step state stays in RegistrationProvider and uses the shared question definitions, preserving answers on back navigation and keeping the existing submission contract unchanged.
- Zaptick contact delivery runs in a server-only helper after local persistence and before confirmation; contact upserts make retries safe, and private credentials never enter the browser.
- Masterclass registrations are private service-role-only records; the public submission function verifies same-origin requests, uses a honeypot and an atomic database rate limit, and stores an idempotency UUID and campaign attribution without exposing registrant data.- The /admin leads page uses Google sign-in plus the admin role in user_roles (checked server-side and by RLS); never expose registrant data without that check.
