# Phase 39 · Logging a past workout

[Phase 38](Missed%20workouts%20review.md) covers a scheduled visit that is still open. Match works when there is already an entry in History. When Alex actually trained but never recorded the session, offer Add past workout in History and from the empty Match view. Check for local work waiting to sync before creating a second entry.

**Approved direction** — Use Recall for quick summaries, Rebuild for detailed manual logging and Shorthand for converting training notes into workouts. Keep the shared review step and optional Match link.

## Three interactive variations

| Design | What to try | Key decision |
| --- | --- | --- |
| **Recall** | Pick Friday, 6 PM and Strength. Select Not sure to leave duration blank. Review and save or choose Add individual sets. | Let someone acknowledge a workout without inventing exercise details. |
| **Rebuild** | Select Include all 3 for pulldowns, add 5 lb to the first set, then review the three entries. | Start at zero selected sets. A check or adjustment includes that row in the draft. The member reviews the result before it enters History. |
| **Shorthand** | Choose lb for the face pull, inspect all eight sets, then link the entry to Pull express. Edit the notes or try Bodyweight and In kg. | Recognize structured English and Spanish lines. Ask about missing units. Hold the whole entry for review when any line is unclear. |

## Proposed counting rules

- A confirmed summary adds one personal workout. It adds a training day only when it is the first workout on that date. It leaves sets, volume, personal bests and the planned visit unchanged.
- A detailed log contributes only selected or confirmed sets. Volume uses the original load and reps before display rounding. Bodyweight exercises add sets and reps. They contribute zero external load.
- Use the date of training for [weekly progress](Weekly%20review.md). Offline entries wait in the [sync queue](Sync%20review.md). Recheck for an overlapping workout when saving. Keeping an existing session adds nothing. A separate visit can use another time.
- A compatible Friday entry can link to the February 5 personal visit. Confirming all three planned set counts marks it complete. A smaller selection shows partial completion. A link creates no extra workout and leaves the saved routine and future dates unchanged.

## Worked examples

Alex is entering a session on Saturday morning, February 6, 2027. Pull express has three 95 lb × 10 pulldowns, three 80 lb × 10 rows and two 35 lb × 12 face pulls. The first six sets total 5,250 lb. The two face pulls add 840 lb, bringing the full workout to 6,090 lb. In Rebuild, increasing the first pulldown to 100 lb gives 2,900 lb across the first three sets.

The scenario menu covers a missing workout, a second visit on the same day, an overlapping entry, an offline save and a workout that syncs from another device at confirmation. Undo returns to the draft. The designs use independent practice histories. A scenario change restarts all three and keeps language and display units.

## Prototype scope

The example offers three past dates and three start times in Puerto Rico. Rebuild uses a fixed routine and 5 lb machine increments. Shorthand accepts up to six lines from eight listed exercises. A weighted line looks like `Row 3 × 10 @ 80 lb`. A bodyweight line looks like `Push-up 3 × 12`. It uses a local format check. Other abbreviations and unrestricted prose need manual edits.

The review uses simulated history and sync events. Checks covered the five scenarios, conversions, bilingual labels, missing units, unsupported movements, saved drafts, partial links, duplicate prevention and undo. The three initial screens were checked at 416, 676, 736 and 1,024 pixels. Production calendar access, syncing between devices and live accounts remain outside this review.
