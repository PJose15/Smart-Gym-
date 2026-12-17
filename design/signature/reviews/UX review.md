# Next Era Fitness · Product design review

**Approved direction** — Use Signature across Next Era Fitness. The comparisons below document how the team chose the direction.

**Original recommendation** — Start with **Signature**. Keep today’s workout, target and previous set visible, with a single action to log. Borrow **Velocity’s** repeat-set shortcut. Test **Studio** with people who rely on a trainer to plan their week. The biggest immediate improvement is giving “Start workout” a real destination on web.

[Screen-by-screen priorities](Screens.md) · [Components, layouts and themes](Components.md) · [Reviewed code](https://github.com/PJose15/Smart-Gym-/tree/a55fdd00bcaf5f0a1475dead90d4e7bed37045f2) · [Original visual brief](https://github.com/PJose15/Smart-Gym-/blob/a55fdd0/design/stitch/design.md)

## Three directions

Try the same job in each design. Start a pull workout, change 90 lb to 95, log a set and skip or adjust the rest. Repeat with offline saving and a failed save. Switch to the trainer view and open a member follow-up. The sample names, programs, codes and numbers are fictional.

| Direction | Member experience | Staff experience | Main trade-off |
| --- | --- | --- | --- |
| **Signature** | A photograph anchors the planned workout. The exercise list remains visible. Weight and reps sit side by side with optional effort directly below. | A stable left rail, summary figures and a selected member or machine alongside the list. | Closest to the existing brief. Needs disciplined photo selection and a high-contrast fallback without a photo. |
| **Velocity** | A compact session count, high-contrast numbers and direct exercise selection. Repeat a recent set and reveal effort only if useful. | A horizontal menu puts the queue and next action above totals. | Favors people familiar with the gym. Lime, condensed headlines and a denser layout move away from the crimson brand. Keep the condensed face out of body copy and long labels. |
| **Studio** | A weekly schedule and coach note explain what’s next. Broad step controls keep each value easy to change. | A light workspace gives the most important figure extra weight. Selected rows reveal a separate detail panel. | Better suited to a coaching-led experience. A light theme needs its own validated palette, assets and night-use testing. The full exercise list is a tap away. |

Signature uses a near-black canvas, crimson actions, brighter red text accents, serif headings and tabular figures. Velocity uses charcoal, lime and squared controls. Studio uses warm ivory, cobalt and rounded controls. The product guide uses **NEXTERA** for the wordmark and **Nexera** for running text, while the current [mobile header](https://github.com/PJose15/Smart-Gym-/blob/a55fdd0/apps/mobile/app/%28tabs%29/_layout.tsx#L228) says **NEXERA**. The proposals explore visible branding only. App identifiers, package names and deep links stay intact.

## Scope and evidence

The local checkout tracks [stage-6-correctness](https://github.com/PJose15/Smart-Gym-/tree/stage-6-correctness) at `a55fdd0`. It contains all commits on the [default branch](https://github.com/PJose15/Smart-Gym-/tree/fc2db23) plus nine. This is a design baseline. The deployed revision is unconfirmed. [Compare the revisions](https://github.com/PJose15/Smart-Gym-/compare/fc2db23...a55fdd0).

| Source | Screens | Files in component directories | Other UI and layout files |
| --- | ---: | ---: | ---: |
| Expo mobile | 18 | 42 | 2 |
| Next.js web | 57 | 131 | 17 |
| **Total** | **75** | **173** | **19** |

The inventory covers 267 non-test TSX files, six web stylesheets and the native theme. Each Expo screen file or Next.js page counts once. The machine web route includes eight internal steps. The 35 archived Stitch screenshots are design references, separate from the implemented UI. The default branch also has three retired pages, recorded in the [screen review](Screens.md#default-branch-only).

I inspected the route structure, rendered design references, component source patterns and selected data paths that affect what users see. I tested the proposed interactions separately in a browser. I did not sign into a live gym, measure real session times, audit production data or run the Expo and Next.js apps against Supabase. Runtime effects below are risks inferred from source unless explicitly marked as preview checks.

## Fix first, regardless of direction

### 1. Tell the truth about saved sets

On a network exception, [useSessionManager](https://github.com/PJose15/Smart-Gym-/blob/a55fdd0/apps/web-admin/src/lib/hooks/useSessionManager.ts#L175-L220) can enqueue a set, add it to the displayed total and return `null`. [SetLogger](https://github.com/PJose15/Smart-Gym-/blob/a55fdd0/apps/web-admin/src/app/m/%5Bslug%5D/components/SetLogger.tsx#L30-L43) throws on that result. [ProgressiveSetForm](https://github.com/PJose15/Smart-Gym-/blob/a55fdd0/apps/web-admin/src/components/scan/ProgressiveSetForm.tsx#L140-L165) then asks for another attempt. A member could enter the same set twice.

Return distinct results for saved, queued and failed. A queued set advances once and carries “Saved offline” through the rest timer and summary. Only a failed write should offer Retry, with weight, reps and effort intact. Reconcile on reconnect by a stable set identifier. Verify that double taps, a lost response and a reconnect all result in one recorded set. Defer any personal record celebration until the server confirms it.

### 2. Make starting a workout different from reading the plan

The two [web home actions](https://github.com/PJose15/Smart-Gym-/blob/a55fdd0/apps/web-admin/src/app/%28member%29/home/components/TodayZone.tsx#L175-L180) and the [middle navigation button](https://github.com/PJose15/Smart-Gym-/blob/a55fdd0/apps/web-admin/src/components/nav/BottomNav.tsx#L192-L212) all lead to `/program`. Its [day cards](https://github.com/PJose15/Smart-Gym-/blob/a55fdd0/apps/web-admin/src/app/%28member%29/program/components/DayCard.tsx) show exercise names and targets as text. [Mobile](https://github.com/PJose15/Smart-Gym-/blob/a55fdd0/apps/mobile/src/components/home/TodayZone.tsx#L175-L183) goes to the scanner.

Prefer Resume for an open workout. On a planned day, Start should open the current machine when its gym-scoped link is known, or ask the member to identify the machine. Keep View plan as a read-only destination. Preserve the gym, machine and return location through sign-in. If a mapping is unavailable, offer a QR prompt or manual selection and explain why. Keep the native scanner and its recent-machine fallback.

### 3. Reduce effort between sets

The [web form](https://github.com/PJose15/Smart-Gym-/blob/a55fdd0/apps/web-admin/src/components/scan/ProgressiveSetForm.tsx#L181-L357) has separate weight, reps, effort and confirm steps, with three step dots. The [native workout](https://github.com/PJose15/Smart-Gym-/blob/a55fdd0/apps/mobile/app/workout/%5Bid%5D.tsx#L242-L305) already groups the inputs. Let returning members reuse a previous set, adjust one number and submit. Keep direct numeric entry alongside steppers in production. Retain the member’s unit, use the machine’s increment and show whether values came from history or a suggestion. Keep assistance optional. Avoid stacking a full-screen reward over rest controls.

### 4. Give progress one time window

The [web period selector](https://github.com/PJose15/Smart-Gym-/blob/a55fdd0/apps/web-admin/src/app/%28member%29/progress/page.tsx#L204-L229) filters weekly volume, records and recent workouts. The [headline numbers](https://github.com/PJose15/Smart-Gym-/blob/a55fdd0/apps/web-admin/src/app/%28member%29/progress/page.tsx#L342-L345) still read all-time totals. Mobile [filters the session query](https://github.com/PJose15/Smart-Gym-/blob/a55fdd0/apps/mobile/app/%28tabs%29/progress.tsx#L172-L205). Derive period totals from the same dated records as the chart or explicitly label lifetime figures. Name independent calendars and current streaks. Test partial weeks, a period with zero sessions and a unit change.

## Visual and interaction quality

| Finding | Recommended change | Acceptance check |
| --- | --- | --- |
| [Mobile colors](https://github.com/PJose15/Smart-Gym-/blob/a55fdd0/apps/mobile/src/theme/colors.ts) and [web tokens](https://github.com/PJose15/Smart-Gym-/blob/a55fdd0/apps/web-admin/src/styles/tokens.css) both define muted text as `#6B6870`. It yields 3.62 to 1 on `#0A0A0C` and 3.30 to 1 on `#16161A`. | Use the brighter secondary token for readable metadata. For a subdued alternative, `#A6A3AD` yields 7.27 to 1 on the card. | Aim for at least 4.5 to 1 for regular text. Check bottom navigation, chart scales and dates in active and inactive states. |
| Crimson `#E0142F` gives white text 4.87 to 1, but as text on the base gives 4.06 to 1. [Trainer badges](https://github.com/PJose15/Smart-Gym-/blob/a55fdd0/apps/web-admin/src/app/%28trainer%29/trainer/today/page.tsx#L52-L70) use white on bright fills, including amber at 1.83 to 1. | Separate action background, link foreground and status colors. Use dark text on bright status fills or a dark tint with bright text. Keep a word or icon with each state. | Test default, selected, hover, focus and disabled controls on every surface. Check the [admin flag labels](https://github.com/PJose15/Smart-Gym-/blob/a55fdd0/apps/web-admin/src/app/admin/feature-flags/page.tsx#L162-L189) and expose checked state. |
| The gym [sidebar](https://github.com/PJose15/Smart-Gym-/blob/a55fdd0/apps/web-admin/src/app/sidebar.module.css#L1-L10) is 220 pixels and cannot shrink. The [staff shell](https://github.com/PJose15/Smart-Gym-/blob/a55fdd0/apps/web-admin/src/components/AppShell.tsx) retains desktop padding. Trainer, owner and platform layouts have separate sidebars. | Use one responsive navigation component with role-specific destinations. Collapse to a compact header or drawer and let lists reveal details on demand. Match the most specific active path. | At 320, 390, 768, 1024 and 1440 pixels, keep actions reachable. Restrict horizontal scrolling to data tables that need it. Test long gym and member names. |
| [Trainer attention items](https://github.com/PJose15/Smart-Gym-/blob/a55fdd0/apps/web-admin/src/app/%28trainer%29/trainer/today/page.tsx#L35-L74) and [owner follow-ups](https://github.com/PJose15/Smart-Gym-/blob/a55fdd0/apps/web-admin/src/components/owner/AtRiskList.tsx#L59-L78) present reasons as static rows. | Show why the person appears and link to the permitted next task. Keep draft review and send separate. | A trainer can review a program and return to the same queue. An owner sees only actions available to that role. |
| The owner [hour chart](https://github.com/PJose15/Smart-Gym-/blob/a55fdd0/apps/web-admin/src/components/owner/SessionsHourlyChart.tsx) uses 8px labels. [Peak hours](https://github.com/PJose15/Smart-Gym-/blob/a55fdd0/apps/web-admin/src/components/owner/PeakHoursGrid.tsx) uses 9px counts and hover titles. | Reduce ticks, give the busiest hour in text and offer a readable list or selected-cell detail. Use a single intensity scale for counts. | Touch, keyboard and screen-reader users can identify the day, hour and count without guessing from color. |
| [Program editing](https://github.com/PJose15/Smart-Gym-/blob/a55fdd0/apps/web-admin/src/app/programs/%5Bid%5D/page.tsx#L325-L358) relies on clicking a heading or paragraph. [Profile preferences](https://github.com/PJose15/Smart-Gym-/blob/a55fdd0/apps/web-admin/src/app/%28member%29/profile/settings/page.tsx#L136-L154) put labels adjacent to selects without connecting them. | Add visible native Edit buttons, associate labels and field errors, restore focus after edits and retain edits on failure. | Complete edits with a keyboard alone. Verify that the control name, changed value and save result are announced. |

Contrast figures use the source colors at full opacity and relative luminance. Image overlays, translucent surfaces, actual rendered font weights and gym branding need separate checks.

## Implementation order after selection

1. **Foundations.** Align the wordmark, type ramp, contrast pairs, spacing, surfaces, focus and motion in the two theme systems. Keep existing aliases temporarily. There are 59 web TSX files with legacy blue token references and 78 mobile or web TSX files with literal 8–11 point or pixel sizes. These are search matches, including comments, rather than 137 distinct issues.
2. **Core workout.** Deliver Home, Program, QR landing, sign-in, machine, logger, rest and summary as a single testable flow. Preserve setup information, alternate machines, kg and lb, queue recovery, optional effort and share choices. Measure the brief’s target of under 90 seconds from first scan to first set on a real device, separately for new and returning members.
3. **Member experience.** Apply the chosen system to feed, reactions, comments, challenges, leaderboards, readiness, check-ins, body map, DNA, progress, notifications and privacy. Keep personal metrics private by default in the proposed flow. Verify empty, loading, sparse data, error and long-content states for every template.
4. **People and operations.** Migrate trainer tasks, programs, assignments, machine and QR management, owner reporting, subscription, setup and platform operations. Share tables, filters, forms, notices and dialogs. Preserve role permissions and gym context. Keep feature changes, billing and message sending behind explicit review.
5. **Verification.** Compare snapshots and keyboard paths at the five target widths. Check phone text scaling, safe areas, reduced motion, camera denial, weak connection, session expiry, retries, duplicate taps and return navigation. Test English and longer translated strings. Report actual timing and failures before releasing any change.

## What the concepts demonstrate

**Preview checks** — I opened all eight views in each of the three directions and checked representative member, setup and owner screens at 320 pixels. I verified offline confirmation, retention of an edited rep count through a failed save and retry, undo, timer adjustments, switching exercises and resetting after a full workout. The default 12-set session produced 7,260 lb, which matches three sets each of 90 × 10, 80 × 10, 35 × 12 and 25 × 12.

The three proposals cover representative member, onboarding, staff and admin tasks. The previews simulate machine recognition, a sample verification code, logging, offline queuing, a failed save, rest, reports, selected records and setup. No camera, real account, payment, messaging or database actions occur. The proposed set controls use pounds and a short effort scale to make the comparison consistent. The four- and eight-week examples demonstrate synchronized totals. The production scope still includes the app’s other ranges and units.

[Workout photography and generation prompt](assets/Photo%20prompt.md) · [Original image](assets/pull-day.png)
