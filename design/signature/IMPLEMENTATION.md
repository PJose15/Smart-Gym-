# Signature in the apps

The [approved designs](README.md) cover all 39 phases. This branch includes the app changes below on top of the stage 6 codebase. Each row distinguishes working paths, including existing features, from the remaining design work. The interactive studies use fictional data. Neither app loads a study as a production screen.

## Start here

Open **Train** in the mobile tab bar or visit `/program/train` as a signed-in web member. [Shared screens](../../apps/signature) use a [web component](../../apps/web-admin/src/components/TrainingWorkspace.tsx) and a [native component](../../apps/mobile/app/%28tabs%29/train.tsx). [Training calculations](../../packages/utils/src/trainingJournal.ts) run on both platforms.

* **Personal journal** saves drafts, routines, visits, goals, targets and personal workouts on the device by gym and member. Use **Sync** to publish changes to the member’s private journal. A stale revision requires a choice between the two copies. Sync currently replaces a whole journal and has a 2 MiB document limit. No automatic merging or background journal upload is included.
* **Verified training** uses the existing machine logging API. The journal reads up to 250 completed sessions and combines them with personal entries for weekly highlights. Entries and distinct training days are separate counts. Manual entries do not create gym rewards, trainer records, attendance, billing events or leaderboard scores.
* **Database** requires [migration 044](../../supabase/migrations/044_signature_journal.sql) after 043 for cross-device journal sync. No backfill is needed. On a database without the migration, local changes remain available with a sync warning. The branch does not apply migrations to hosted databases.
* **Release checks** should include a real test membership on two devices, a test gym with active machines, an offline and reconnect cycle, role-specific navigation, QR camera access and browser push permission. The automated checks use test data, no live gym accounts.

## Phase coverage

| Phase | In the app | Remaining design work or boundary |
| --- | --- | --- |
| 01 | Shared Inter, Playfair Display and JetBrains Mono files, photographic Train and access headers, higher contrast surfaces and text. | Older custom views still have local styles. |
| 02 | Home, Train, Scan, Progress and You. Community and coaching have Home and Train shortcuts. | Web uses the phone camera’s QR link or the directory. Expo has the in-app camera. |
| 03 | Express logging, guided steps, repeat last set, personal corrections and equipment switching. | Editing a committed machine record needs a separate correction workflow. |
| 04 | Progress shows trends and records. Week combines personal highlights with machine history. Recovery has dedicated web and native routes. | Existing progress charts use verified sessions. |
| 05 | Coach connects the latest debrief, current program, check-ins and two-way conversations. | Members reply in existing threads with active staff. Refresh shows up to 100 recent messages. |
| 06 | Community links group challenges, activity, reactions and optional leaderboard viewing. | No change to gym competition enrollment rules. |
| 07 | Express and Guided controls, last-set context and existing QR station routes. | A gym must supply equipment instructions. |
| 08 | You links the member profile, Training DNA, preferences, reminders and goals. | Profile and privacy controls still vary by platform. |
| 09 | Staff rail, searchable roster, equipment codes, muscle filters and existing maintenance operations. | No new staff permission model. |
| 10 | Searchable program library, manual day editor with member preview, assignment confirmation and AI creation. | The AI creation form and manual editor remain separate screens. |
| 11 | Owner overview, activity chart and retention list have direct jump links. | Outreach still uses existing actions. |
| 12 | The account, verification, subscription and setup sequence shows its current step. Existing setup checklist and imports remain available. | No changes to billing or import jobs. |
| 13 | Platform navigation groups health, directory, revenue, AI costs and operations. | Uses existing metrics and detail pages. |
| 14 | Draft inbox, member signals, editable personalized openings and send review. | Opening choices do not train a custom AI voice. |
| 15 | Returning-member welcome on web with a device flag, phone sign-in and separate staff and admin links. | Existing native sign-in remains in use. |
| 16 | Home shortcuts connect today’s plan to Agenda, Week, Coach and Community. | Agenda is a personal plan, separate from trainer assignments. |
| 17 | Personal recap, set breakdown, undo, routine saving and explicit sharing. | Sharing uses the OS sheet or clipboard, without an automatic social post. |
| 18 | Web alerts, read history, browser push controls and open-visit reminders complement the native inbox. | No new scheduled email or push digest service. |
| 19 | Personal draft restore, explicit sync and revision conflicts. Queued machine sets are distinguished from failures and checked before backfill. | Machine and journal queues remain separate. Cold startup needs the membership to resolve. |
| 20 | Train shows the active program, current lineup, preparation, scheduling and personal targets. | Personal edits do not mutate coach assignments. |
| 21 | Search equipment by name, QR code, location and muscle. Show setup cues, pins and alternatives. | Uses recorded locations. No indoor routing or live occupancy. |
| 22 | Trainer desk, status filters, split client preview and links to coaching records and messages. | Uses the existing trainer record and messaging APIs. |
| 23 | Reduced-motion styles, native tab motion preferences, visible focus, status feedback and existing celebrations. | Physical-device accessibility review remains. |
| 24 | The member’s gym name appears with the shared training identity, and Community links the existing club experience. | A configurable branded homepage builder is outside this implementation. |
| 25 | Responsive staff rails and mobile docks, with a split view in the trainer portfolio. | Other data tables keep their existing detail routes. |
| 26 | Preferred units, conversion controls, Spanish equipment labels, local dates and bilingual structured notes. | The complete app and gym-authored content are not fully translated. |
| 27 | Independent program, equipment and history reads with retry, local journal fallback and first-use actions. | First sign-in still requires connectivity. |
| 28 | Inline set edits, guided entry, save review, schedule confirmation and two-step destructive actions. | Existing staff forms keep their own validation. |
| 29 | Search sections, workouts, routines and equipment. Pin shortcuts and filter staff directories. | Search respects each workspace’s data scope. |
| 30 | Direct entry, equipment guidance and a resumable personal workout. | Verified machine sessions retain their own logging path. |
| 31 | Trainers preview and send targets in Messages. Members compare with the last set and opt in before the next personal lineup. | Accepting a proposal only changes the member’s journal. An explicit reply is required to notify a coach. |
| 32 | Time estimates, manual set removal and scheduling the remaining lineup. | The estimate uses three minutes per set. |
| 33 | Week shows Monday-based highlights, dated history and a personal training-day goal. | History is bounded by the session query above. |
| 34 | Program completion summary, progress, coaching and personal next-week scheduling. | No automatic reassignment to a new trainer program. |
| 35 | Freestyle, one-time lineups and replay from history. | Personal workouts do not change the assigned plan. |
| 36 | Snapshot a completed workout, search routines, remix a copy or remove a template. | Existing scheduled snapshots keep their original sets. |
| 37 | One-time and weekly scheduling with date validation and collision checks. | Current choices are one visit or 4, 8 or 12 weekly visits. Conflicts check equal start times. |
| 38 | Move a missed visit, shift following open visits or link a same-day workout. Partial matches and unlinking preserve training totals. | Matching uses exercise names and set counts. |
| 39 | Recall with optional duration, individual sets, structured English and Spanish notes, review, overlap checks, optional matching and undo. | Ambiguous lines require correction. Offline confirmation cannot check an unavailable server. |

## Verification

Run the workspace type checks, lint, web build, both Jest suites, utility tests and AI tests. [Journal tests](../../packages/utils/src/__tests__/trainingJournal.test.ts) cover the 6,090 lb example, mixed units, ambiguous lines, calendar boundaries, conflicts and partial completion. [Interaction tests](../../apps/web-admin/src/components/__tests__/Signature.test.tsx) cover save and undo, restore and repeat, offline capture and conflicting revisions. Test migration 044 with separate authenticated members and an anonymous role before any production rollout.
