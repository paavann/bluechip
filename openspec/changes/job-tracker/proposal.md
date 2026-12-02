# Proposal

## Why

The Job Tracker is the daily operational hub for senior Indian professionals running active searches across Tech, Banking and Finance, Consulting, Manufacturing, and Healthcare, yet it currently uses a cluttered seven-stage pipeline, misses major Indian senior sourcing channels (such as IIM Jobs and Indeed), lacks duplicate warnings and follow-up urgency cues on cards, awards XP repeatedly whenever cards bounce between stages, and forces mobile users onto a wide horizontal board without drag-and-drop on desktop. Simplifying the pipeline to five stages, speeding up job capture with source chips and best-effort URL autofill, locking XP rewards once per job stage, and adapting the layout for desktop drag-and-drop and phone stage tabs turns the tracker into a fast, trustworthy daily habit.

## What Changes

- **Quick source selection with colour tags and URL auto-detection (2.1):** Replace the basic dropdown with quick-pick source chips for `LinkedIn`, `Indeed`, `IIM Jobs`, `Naukri`, `Company Career Websites`, `Recruiter Headhunts`, `Executive Referrals`, and an `Other` fallback (mapping legacy source names cleanly), render a distinct colour-coded source tag on every job card, allow editing source in the detail panel, and automatically select the matching source chip from pasted job URLs.
- **Preserved full JD storage and best-effort URL autofill (2.2):** Keep storing `job_url` and `jd_text` (up to 20,000 characters, ready for AI analysis and upcoming Section 3 resume tailoring) while adding an SSRF-guarded, best-effort metadata/`JobPosting` JSON-LD autofill helper that populates Role, Company, and JD from public career sites and gracefully falls back to manual entry when major job boards block automated fetches.
- **BREAKING — Five-stage pipeline consolidation & Closed outcomes (2.3):** Replace the seven stages (`wishlist`, `applied`, `phone_screen`, `interview`, `final_round`, `offer`, `closed`) with five (`Saved`, `Applied`, `Interview`, `Offer`, `Closed`) via a Postgres `job_stage` enum migration (`wishlist` -> `saved`, `phone_screen`/`final_round` -> `interview`), preserving legacy round context (`phone_screen` / `final_round`) in migrated history/notes, keeping `Closed` transitions zero-friction while exposing the `outcome` field (`Offer accepted`, `Declined`, `Rejected`, `Cancelled`) in the card detail panel, and updating board KPIs and admin pipeline counts.
- **Two-tier repeat job detection (2.4):** Check newly added jobs against existing cards by normalized `job_url` or normalized `company + role`; show a primary warning (`Open existing` / `Add anyway`) when an active card matches, and a lighter informational notice when a `Closed` card matches.
- **Notes and colour-coded follow-up urgency (2.5):** Keep existing notes and timestamped notes logs unchanged while adding a clearly labelled follow-up badge on cards (**green** upcoming, **amber** due today, **red** overdue) evaluated against the member's local calendar date (fixing UTC date skew) and suppressing overdue red on `Closed` cards while keeping the stage-duration dot distinct.
- **One-time XP rewards per job stage (2.6):** Track `xp_awarded_stages` per job (backfilled from `stage_history` for existing cards) so XP (`Applied` +30, `Interview` +50, `Offer` +100) is awarded strictly on the first time a given job reaches each rewarded stage, preventing repeat XP farming when moving cards back and forth and guarding the `Offer` celebration banner when 0 XP is awarded.
- **Responsive desktop drag-and-drop and phone stage tabs (2.7):** Render a 5-column flexible board (`>= 1024px`) with stage-to-stage drag-and-drop (and accessible quick-move fallback) auto-sorted within each column, switching below `1024px` to top stage tabs with counts, full-width cards, tap-friendly move menus, and single-column stacked form/detail drawers.

## Capabilities

### New Capabilities
- `job-tracker`: End-to-end senior job search pipeline covering quick source chips with colour tags and URL hostname detection, best-effort public JD autofill with manual fallback, five-stage lifecycle (`Saved`, `Applied`, `Interview`, `Offer`, `Closed`) with optional closed outcomes, two-tier repeat-job detection, colour-coded local-date follow-up badges, strict per-job one-time stage XP tracking, and responsive desktop drag-and-drop plus mobile stage-tab workflows.

### Modified Capabilities
<!-- No existing capability specs in openspec/specs/ govern Job Tracker requirements; admin telemetry in admin-workspace remains unchanged in spec behavior while adapting to the 5-stage enum internally. -->

## Impact

- **Database & Types (`packages/supabase`):** New migration migrating `public.job_stage` to 5 values (`saved`, `applied`, `interview`, `offer`, `closed`), migrating existing `jobs` rows and preserving `phone_screen`/`final_round` context in `stage_history`/notes, adding `xp_awarded_stages` (backfilled from `stage_history`), and updating `packages/supabase/src/types.ts`.
- **Shared Helpers (`packages/shared`):** Pure helpers for job stage/source constants, URL & `company + role` duplicate normalization, local-date follow-up status calculation, and unit tests.
- **Server Functions (`apps/cmdos/src/lib`):** Updates to `jobs.functions.ts` (`STAGES`, `STAGE_LABELS`, `outcome` support, atomic one-time stage XP awarding, SSRF-guarded best-effort URL metadata extraction) and `admin.functions.ts` (`jobs_interview` aggregation updated for `interview`).
- **UI (`apps/cmdos/src/routes/_authenticated/jobs.tsx`):** Rebuilt responsive board (`>= 1024px` 5-column drag-and-drop + `< 1024px` stage tabs and tap menus), source quick-pick chips and colour tags, repeat-job warning/notice flow, follow-up urgency badges, `outcome` selector in detail panel, and conditional Offer XP celebration.
