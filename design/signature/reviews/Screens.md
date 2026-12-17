# Screen review

Each link points to the reviewed revision. The right column lists proposed work and acceptance checks. The screen names beginning with `app/` are Expo file identifiers. Dynamic paths count once, regardless of record count. Multiple steps that share one route count once.


## Join and get started

| Screen source | Design priority |
| --- | --- |
| [`app/auth`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/app/auth.tsx) | Separate joining a gym from returning to an account. Keep demo access visually secondary. |
| [`/auth`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/auth/page.tsx) | Make the account type explicit and keep the return destination during sign-in. |
| [`/staff/login`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/staff/login/page.tsx) | Show gym and role after sign-in, with a recovery path for the wrong account. |
| [`/admin/login`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/admin/login/page.tsx) | Identify platform access before the credentials form. Keep its recovery copy distinct from gym staff. |
| [`/signup`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28onboard%29/signup/page.tsx) | Retain inline errors and the existing duplicate-email sign-in link. Move optional details below required fields. |
| [`/verify-email`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28onboard%29/verify-email/page.tsx) | Show the destination, resend status and how to correct an address without losing setup. |
| [`/subscribe`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28onboard%29/subscribe/page.tsx) | Keep price, interval, trial terms and the next charge together as the user changes plans. |
| [`/setup`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28onboard%29/setup/page.tsx) | Give first-machine creation one primary action, then prioritize testing its QR code before printing. |
| [`/setup/import`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28onboard%29/setup/import/page.tsx) | Group rejected CSV rows by cause and show a valid-row count before import. |

## Start, log and finish

| Screen source | Design priority |
| --- | --- |
| [`app/index`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/app/%28tabs%29/index.tsx) | Show resume, planned session or free scan as the single primary action. Put milestones after it. |
| [`/home`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/home/page.tsx) | Separate opening the first planned machine from reviewing the plan. Move stats below the task. |
| [`app/program/index`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/app/program/index.tsx) | Expand today by default. Keep rest days explicit and keep scan reachable. |
| [`/program`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/program/page.tsx) | Make a linked exercise actionable if a valid machine link is available. Keep an alternative for unmapped exercises. |
| [`app/scan`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/app/%28tabs%29/scan.tsx) | Keep recent machines available after camera denial. Add a code or name fallback for first-time users. |
| [`app/machine/[slug]`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/app/machine/%5Bslug%5D.tsx) | Retain the sticky action. Summarize target and history near it and keep setup, cues and alternatives easy to find. |
| [`/m/[slug]`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/m/%5Bslug%5D/page.tsx) | Keep the machine visible through sign-in. Confirm a queued set once. Allow the next set without repeating the whole wizard. |
| [`app/workout/[id]`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/app/workout/%5Bid%5D.tsx) | Group weight and reps, label optional effort, show the last set and make queued rows unmistakable. |
| [`app/workout/complete/[id]`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/app/workout/complete/%5Bid%5D.tsx) | Lead with completed work, distinguish sync status and keep public sharing opt-in. |

## Progress, recovery and coaching

| Screen source | Design priority |
| --- | --- |
| [`app/progress`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/app/%28tabs%29/progress.tsx) | Label the 28-day calendar separately from the selected range. Put a useful first-session state under the filters. |
| [`/progress`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/progress/page.tsx) | Make the totals respond to date filters or explicitly label lifetime totals and the independent 30-day calendar. |
| [`app/exercise/[name]`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/app/exercise/%5Bname%5D.tsx) | Label estimated strength as an estimate, with units and the date of the latest datapoint. |
| [`/readiness`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/readiness/page.tsx) | Pair score and zone with its primary factor. Show when there is too little data to calculate it. |
| [`/check-ins`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/check-ins/page.tsx) | Pin the reply action to the current check-in, distinguish saved from sent and collapse history. |
| [`app/coach-notes/index`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/app/coach-notes/index.tsx) | Prioritize unread feedback and identify the coach and training date. |
| [`app/coach-notes/[id]`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/app/coach-notes/%5Bid%5D.tsx) | Keep author and date with the note and restore list position on return. |
| [`app/notifications/index`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/app/notifications/index.tsx) | Separate new from earlier activity and preserve the destination when session renewal is required. |
| [`app/profile`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/app/%28tabs%29/profile.tsx) | Keep the four sections discoverable with long labels and large text, including DNA and body map. |
| [`/profile`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/profile/page.tsx) | Move the latest coaching item closer to the identity row and group achievements and recovery by goal. |
| [`app/settings`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/app/settings.tsx) | Preview unit and privacy changes in context. Isolate account actions from workout preferences. |
| [`/profile/settings`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/profile/settings/page.tsx) | Associate the weight and date labels with their selects. Explain exactly who can see each shared metric. |

## Community

| Screen source | Design priority |
| --- | --- |
| [`app/feed`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/app/%28tabs%29/feed.tsx) | Keep the current filter when returning from a challenge. Put reaction and comment counts next to their controls. |
| [`/feed`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/feed/page.tsx) | Retain accessible reactions and show a failed-post recovery option without discarding the comment. |
| [`/gym`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/gym/page.tsx) | Make challenges, rankings and the feed consistent destinations across the gym hub and feed header. |
| [`app/challenges`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/app/%28tabs%29/challenges.tsx) | Separate challenges a member has joined from available challenges. Keep progress and end date together. |
| [`/gym/challenges`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/gym/challenges/page.tsx) | Use the same status terms as mobile. Separate no available events from failed loading. |
| [`app/challenges/[id]`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/app/challenges/%5Bid%5D.tsx) | Show personal progress and the goal before ranking. Give joining a visible pending state. |
| [`/gym/challenges/[challengeId]`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/gym/challenges/%5BchallengeId%5D/page.tsx) | Label the scoring unit and remaining time, including the ended state. Keep the member visible in long standings. |
| [`app/leaderboard`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/mobile/app/leaderboard.tsx) | Expose the active period and the member’s position without requiring a scroll through all ranks. |
| [`/gym/leaderboard`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28member%29/gym/leaderboard/page.tsx) | Announce the selected period and preserve one-entry and unranked states. |

## Trainer

| Screen source | Design priority |
| --- | --- |
| [`/trainer/today`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28trainer%29/trainer/today/page.tsx) | Link each attention item to a member or conversation. Offer a retry in place when the fetch fails. |
| [`/trainer/members`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28trainer%29/trainer/members/page.tsx) | Keep search and assignment context on return. Make the last session and follow-up reason easy to compare. |
| [`/trainer/members/[memberId]`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28trainer%29/trainer/members/%5BmemberId%5D/page.tsx) | Keep a persistent member identity across the five tabs, with keyboard navigation and a compact narrow layout. |
| [`/trainer/messages`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28trainer%29/trainer/messages/page.tsx) | Put unread state, sender and last activity in a consistent order. |
| [`/trainer/messages/[memberId]`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28trainer%29/trainer/messages/%5BmemberId%5D/page.tsx) | Keep the recipient pinned above the thread. Distinguish pending and failed delivery and retain an unsent draft. |
| [`/trainer/profile`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/%28trainer%29/trainer/profile/page.tsx) | Separate personal details, gym affiliation and account actions. |

## Gym operations

| Screen source | Design priority |
| --- | --- |
| [`/`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/page.tsx) | Group routes by coaching, equipment and reporting. Prioritize work that requires a decision over totals. |
| [`/machines`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/machines/page.tsx) | Give six-column rows a compact fallback. Keep QR export separate from destructive machine actions. |
| [`/members`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/members/page.tsx) | Separate searching existing people from adding a member and name the selected gym in the form. |
| [`/members/[id]`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/members/%5Bid%5D/page.tsx) | Keep member identity and current assignment visible while changing a program. |
| [`/members/[id]/analytics`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/members/%5Bid%5D/analytics/page.tsx) | Keep date range, units and the route back to the selected member near the heading. |
| [`/members/discomfort`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/members/discomfort/page.tsx) | Prioritize unresolved reports with date and member context. Keep status comprehensible without color. |
| [`/assignments`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/assignments/page.tsx) | Preview trainer, member and current relationship before committing a change. |
| [`/programs`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/programs/page.tsx) | Distinguish manual creation, AI drafts and active plans, including the first empty library. |
| [`/programs/create`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/programs/create/page.tsx) | Save progress across day creation and distinguish required details from optional programming. |
| [`/programs/[id]`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/programs/%5Bid%5D/page.tsx) | Give editable titles a visible keyboard-operable edit control. Separate day editing from assignments. |
| [`/programs/generate`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/programs/generate/page.tsx) | Keep constraints visible during generation. Require a legible draft review before using a program. |
| [`/copilot`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/copilot/page.tsx) | Preserve approval and rollback. Separate editing from sending and keep the recipient on the final action. |
| [`/copilot/at-risk`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/copilot/at-risk/page.tsx) | Lead with the reason and last activity, with a path to the relevant member record. |
| [`/copilot/style`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/copilot/style/page.tsx) | Pair each preset with a short preview and a clearly scoped save action. |
| [`/gamification/badges`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/gamification/badges/page.tsx) | Group badges by criterion and show the threshold in readable text alongside the icon. |
| [`/leaderboard`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/leaderboard/page.tsx) | Differentiate staff rankings from the personal leaderboard. Scope each filter to a gym and period. |
| [`/analytics`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/analytics/page.tsx) | Give charts a shared period, units and text summaries. Provide a narrow-screen alternative to dense grids. |
| [`/settings`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/settings/page.tsx) | Identify the affected gym and distinguish gym options from platform-wide changes. |

## Gym owner

| Screen source | Design priority |
| --- | --- |
| [`/owner/dashboard`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/owner/dashboard/page.tsx) | Put today’s usage beside follow-ups. Keep hour labels legible and summarize the busiest time in words. |
| [`/owner/billing`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/owner/billing/page.tsx) | Show present plan, usage and subscription status before upgrades. Label the handoff to the payment portal. |
| [`/owner/settings`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/owner/settings/page.tsx) | Preview the gym identity with member-facing colors and explain what hiding branding changes. |

## Platform administration

| Screen source | Design priority |
| --- | --- |
| [`/admin/overview`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/admin/overview/page.tsx) | Separate business metrics from urgent service incidents. Keep global scope unmistakable. |
| [`/admin/health`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/admin/health/page.tsx) | Add last checked time to service status and a route to the relevant unresolved issues. |
| [`/admin/gyms`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/admin/gyms/page.tsx) | Keep status filters and gym identity visible when inspecting a record or changing a plan. |
| [`/admin/members`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/admin/members/page.tsx) | Distinguish duplicate names by gym and keep the current query on return. |
| [`/admin/billing`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/admin/billing/page.tsx) | Include period and currency for recurring revenue. Explain abbreviations where first shown. |
| [`/admin/ai-costs`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/admin/ai-costs/page.tsx) | Keep day and month totals distinct. Pair spend with its applicable budget and date. |
| [`/admin/errors`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/admin/errors/page.tsx) | Surface unresolved issues, timestamp and affected gym before detailed diagnostics. |
| [`/admin/agents`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/admin/agents/page.tsx) | Keep configuration state distinct from execution history. Pair outcomes with their timestamps. |
| [`/admin/feature-flags`](https://github.com/PJose15/Smart-Gym-/blob/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2/apps/web-admin/src/app/admin/feature-flags/page.tsx) | Use a named switch with machine-readable state, high-contrast on/off text and explicit scope before confirmation. |

## Default branch only

The default branch contains [maintenance](https://github.com/PJose15/Smart-Gym-/tree/fc2db23/apps/web-admin/src/app/maintenance), its detail screen and [occupancy](https://github.com/PJose15/Smart-Gym-/tree/fc2db23/apps/web-admin/src/app/occupancy). [Stage 3](https://github.com/PJose15/Smart-Gym-/commit/297b222) removed them because the supporting data was absent. Keep the existing owner peak-hours chart in scope. Leave these three older routes retired unless the product decision changes.
