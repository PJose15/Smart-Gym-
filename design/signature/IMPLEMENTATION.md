# Signature in the apps

The [approved designs](README.md) cover all 39 phases. This branch includes the app changes below on top of the stage 6 codebase. Each row distinguishes working paths, including existing features, from the remaining design work. The interactive studies use fictional data. Neither app loads a study as a production screen.

## Start here

Open **Train** in the mobile tab bar or visit `/program/train` as a signed-in web member. [Shared screens](../../apps/signature) use a [web component](../../apps/web-admin/src/components/TrainingWorkspace.tsx) and a [native component](../../apps/mobile/app/%28tabs%29/train.tsx). [Training calculations](../../packages/utils/src/trainingJournal.ts) run on both platforms.

* **Personal journal** saves drafts, routines, visits, goals and targets by gym and member on the device. Autosync runs after edits while Train is mounted and retries when unavailable. Sync offers manual refresh and control over automatic uploads. A competing revision pauses uploads for review. Each journal has a 2 MiB limit.
* **Machine training** uses the authenticated session API. An ID follows each new set through retries. Personal entries never generate rewards, attendance, billing or leaderboard scores.
* **Staff access** uses responsive web workspaces on desktop and phones. The native app links to the configured staff and admin sign-in pages without passing member credentials.

## Database setup

Apply these migrations in order after 043 before releasing the clients. This branch does not run them against a hosted database.

| Migration | Purpose |
| --- | --- |
| [044](../../supabase/migrations/044_signature_journal.sql) | Private journals with revision checks |
| [045](../../supabase/migrations/045_workout_receipts.sql) | Retry receipts and machine set corrections |
| [046](../../supabase/migrations/046_signature_community.sql) | Ranking preferences, posting, withdrawal and club information |
| [047](../../supabase/migrations/047_training_digest.sql) | Opt-in digest, local time and duplicate prevention. Reuses the cron, network extension and protected webhook settings from 040 |
| [048](../../supabase/migrations/048_signature_staff.sql) | Template saves, staff reminders and reviewed coach notes |

## Phase coverage

| Phase | In the app | Remaining design work or boundary |
| --- | --- | --- |
| 01 | Shared Inter, Playfair Display and JetBrains Mono files, photographic Train and access headers, higher contrast surfaces and text. | Older custom views still have local styles. |
| 02 | Home, Train, Scan, Progress and You connect member features. Web equipment can scan QR codes on supported devices. Both clients recognize printed station URLs. | Web uses the browser’s QR detector or code search. Camera access starts after a tap. |
| 03 | Express and guided logging, repeats, a persistent rest deadline and machine switching. History → Breakdown → Edit reviews a replacement set. | Confirmed machine edits require a current revision. Existing awards and shared copies stay unchanged. |
| 04 | Progress → All training combines journal and machine sessions for 4, 8 or 12 weeks. Inspect a baseline or record and open the matching workout. Recovery stays separate. | Personal and machine records are separate. Compare like exercises at equal reps. |
| 05 | Briefing, connected programs, check-ins, replies, weight targets and time proposals. | Members reply within established staff threads. The thread list covers the latest 100 messages. |
| 06 | Group challenges, activity and reactions, optional rankings with tied scores and privacy controls. | New preferences start with automatic posts and leaderboard visibility off. Earlier settings are retained. |
| 07 | QR lookup, express entry, walkthroughs, prior set context, manual equipment code entry and swaps. | Instructions come from each gym. |
| 08 | You connects profile, Training DNA, goals, sharing, leaderboard, units, digest, text size and rest duration. | Account and operating-system controls are platform-specific. |
| 09 | Staff rail, roster, machine search, gym-scoped codes, active equipment labels, maintenance and internal follow-ups. | Existing staff roles determine access. |
| 10 | Library opens one editor for manual and suggested programs. Rename days, reorder, link machines, restore suggestions, preview, edit and assign. | Owners and template authors can replace a template. Saved assignments with snapshots keep those snapshots. |
| 11 | Overview, daily and seven-day hourly charts with local comparisons, owner follow-up assignment, due dates, completion and reopening. | Charts count session starts. Reminders are internal and do not contact members. |
| 12 | Account, verification, subscription, checklist, CSV review and first-machine destination check before PDF download. | Uses existing subscription terms and imports. Printed labels need a physical scan test. |
| 13 | Platform navigation groups health, directory, revenue, AI costs and operations. | Uses existing metrics and detail pages. |
| 14 | Draft review, member context, voice preview, editing, approval, Outbox, withdrawal, reopening, guarded sends and audit records. | Opening and sign-off presets stay on the current device per gym and staff account. The app does not train a model. |
| 15 | First visit, returning-member shortcut, phone verification and separate role gateways. Expo opens staff and platform sign-in at the configured HTTPS site. | Member features run in Expo. Staff, owner and platform workspaces use responsive web on phones. |
| 16 | Home shortcuts connect today’s plan to Agenda, Week, Coach and Community. | Agenda is a personal plan, separate from trainer assignments. |
| 17 | Recap, reviewed edits, undo, routine saving and opt-in sharing with caption, name and volume controls. Remove shared posts from You. | Gym publishing uses a daily receipt. Copies sent through device sharing cannot be recalled. |
| 18 | Alerts, read history, push controls, opt-in daily agenda or Monday recap and local quiet hours. | Server delivery needs migration 047, scheduler configuration and push permissions. The digest reads synced visits. |
| 19 | Local restore, pending sets, retries, durable identifiers, autosync, manual refresh and conflict review. Mobile can reopen a cached gym while offline with a valid local session. | First sign-in needs connectivity. Cross-device conflicts require a choice. |
| 20 | Train reads trainer templates and active generated programs. Members can prepare, schedule and accept personal targets. | Personal edits leave trainer assignments intact. |
| 21 | Search names, QR codes, areas and muscles. Filter by zone and review setup, recent activity, pins and similar equipment. | The activity window covers unfinished sessions updated in ten minutes. It cannot guarantee availability or indoor directions. |
| 22 | Trainer desk with reminders, retained portfolio filters and sorting, split preview, keyboard navigation, journal, messaging and schedule proposals. | Reminder changes and proposal acceptance are separate operations. |
| 23 | Reduced motion, native motion preferences, large text, visible focus, keyboard controls, status feedback and celebrations. | Physical device and screen reader testing remains. |
| 24 | Owner color and headline preview, dual branding on Train, a quiet workout surface and a club home with approved logo, hours and feed options. | Uses the gym’s existing settings. Logo display depends on an allowed HTTPS image source. |
| 25 | Responsive rails and docks, wrapping tabs and split trainer portfolio with retained selection. | Full records open on their existing routes. |
| 26 | English and Puerto Rican Spanish training controls, bilingual exercise search, original coaching text, display units and adjacent stack increments. | Some dynamic and older screens remain English. A member verifies the actual setting on each machine. |
| 27 | Independent program, equipment and history reads with retry, local journal fallback and first-use actions. | First sign-in still requires connectivity. |
| 28 | Inline set edits, guided entry, save review, schedule confirmation and two-step destructive actions. | Existing staff forms keep their own validation. |
| 29 | Search sections, workouts, routines and equipment. Pin shortcuts and filter staff directories. | Search respects each workspace’s data scope. |
| 30 | Direct entry, setup guidance, machine history, persistent rest deadlines and resume support. | Personal logs and verified machine sessions have separate storage. |
| 31 | Debrief, personal and coach targets, compare with the last set, approval and carryover. Members can review and move a matching visit. | Neither accepting a target nor moving a visit sends an automatic reply. |
| 32 | Time estimates, manual set removal and scheduling the remaining lineup. | The estimate uses three minutes per set. |
| 33 | Weekly highlights, unbounded session pagination, dated drill-down, training-day and set goals. | Weeks start Monday. The Trends screen uses rolling seven-day windows. |
| 34 | Program progress, completion, program or personal routine selection, first-week preview, optional prior loads, scheduling and undo. | Scheduling a personal week does not start a new trainer assignment. |
| 35 | Freestyle, one-time lineups and replay from history. | Personal workouts do not change the assigned plan. |
| 36 | Snapshot a completed workout, search routines, remix a copy or remove a template. | Existing scheduled snapshots keep their original sets. |
| 37 | One-time visits, duration, recurrence over 1–52 weeks and interval conflict checks including midnight. | A collision requires choosing another slot. |
| 38 | Move a missed visit, shift following open visits or link a same-day workout. Partial matches and unlinking preserve training totals. | Matching uses exercise names and set counts. |
| 39 | Recall with optional duration, individual sets, structured English and Spanish notes, review, overlap checks, optional matching and undo. | Ambiguous lines require correction. Offline confirmation cannot check an unavailable server. |

## Verification

* Run workspace type checks and lint, the web production build, Expo exports for iOS and Android, web and mobile Jest, and both Vitest suites.
* [Training tests](../../apps/web-admin/src/components/__tests__/Signature.test.tsx) exercise save, restore, sync, conflicts, proposals, reviewed corrections, sharing, QR camera cleanup and kickoff. [Mobile queue tests](../../apps/mobile/src/lib/__tests__/signatureSync.test.ts) cover receipt replay, storage errors and concurrent writes. [Calculation tests](../../packages/utils/src/__tests__/trainingInsights.test.ts) cover mixed units, date boundaries, comparisons, recurrence, QR inputs and proposals.
* [Database checks](../../supabase/tests/signature.mjs) run against an isolated PostgreSQL fixture. From the repository root run `node supabase/tests/signature.mjs` with `@electric-sql/pglite` 0.3.14 available or set `PGLITE_MODULE` to its local ESM entry. The fixture supplies minimal membership and authentication tables and exercises the new functions. It skips the hosted cron scheduler.
* Before releasing, verify live test memberships on two devices, offline reconnection, real QR labels, push permissions and quiet hours, staff role transitions, screen readers and sandbox billing. The automated checks do not send messages or trigger real billing.
