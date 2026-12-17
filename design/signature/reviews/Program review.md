# Phase 10 · Training program builder

**Carried forward** — Dispatch opens the staff workspace, Roster manages member and trainer relationships, and Floor connects machines to their QR labels. This phase covers the work before assignment. The staff member chooses a starting point, edits a week, checks the member experience and confirms who receives the program.

## Approved direction

**Library** opens Programs. **Canvas** handles every workout edit. **Coauthor** offers an optional AI-assisted starting point. All three share one member preview and one assignment review.

| Starting point | What happens next |
| --- | --- |
| Library → Strength foundations → Customize in Canvas | Staff edit a private copy. The source and any member using it stay unchanged. |
| Library → Blank program | Canvas opens an empty week. Choose a day, add a session and set exercise targets. |
| Library → Draft with AI | Coauthor proposes a week based on the brief. Open it in Canvas to review the exercises and targets. A changed brief needs a fresh proposal. |
| Library → Saved draft | Canvas resumes that draft. When switching away from unsaved work, staff can save it, discard the edits or keep working. |
| Canvas → Member preview → Review assignment | Staff check the member, trainer, current plan and start date. Only confirmation changes the example assignment. |

The assignment keeps its own copy. Staff can return to Library, reopen the draft and change a target without changing the member’s version. The sample member stands in for the person selected in Roster.

## Original design study

| Design | Opening experience | Try it | Tradeoff |
| --- | --- | --- | --- |
| Canvas | A seven-day schedule beside the exercise editor | Move Pull day to Tuesday, change the first exercise and preview the week. | Direct control works well for precise edits. Starting from an empty week takes more decisions. |
| Library | A visual catalog of active plans, templates and AI drafts | Choose Strength foundations, customize a copy and return to the source. | Reuse saves time. The original and the working draft need distinct labels. |
| Coauthor | A brief for the goal, number of sessions, exercise count and equipment | Generate a bodyweight draft, open it in the editor and swap in a machine. | A starting draft is convenient. Staff need to see where later edits depart from the brief. |

## How the pieces fit

- **Programs** shows which items are active, reusable or awaiting staff review. Editing a copy leaves existing assignments untouched.
- **Details** edits the program title and duration. The example repeats a weekly schedule for four, six or eight weeks. It does not model progression between weeks.
- **Canvas** keeps rest days visible. Pick a day to add a session, move one to an open day, change a session name or turn a training day into a rest day. Edit sets, reps, rest and order. A swap keeps the current targets for review.
- **Draft options** shows the working copy and its last save. Undo reverses the latest edit. The demo supports one open draft, multiple saved drafts and up to five exercises per session. It can restore up to 12 drafts when reopened.
- **Coauthor** uses fixed sample rules to demonstrate the interaction. The selected brief stays visible in review. Changes to session count, exercise count or equipment are flagged. A coach can review the difference and decide whether to keep it.
- **Preview** opens a member’s week and shows the first exercise. A machine needs a matching Studio Norte link or an explicit manual-entry choice. An empty session or unresolved machine prevents assignment.
- **Assignment** shows the member, trainer, current program, proposed program and Monday start date. A separate confirmation updates only the demo. The trainer and completed workouts stay in place.

## Repeatable checks

1. Start with **Luis · First program**. Select **Strength foundations** and choose **Customize in Canvas**. Change the lat pulldown target from three to four sets. The weekly count increases from 39 to 40. Move the day and confirm that the total stays at 40.
2. Change the title in **Details** and save the draft. Reopen the original in Library to check its name and weekly total. Choose **Resume in Canvas** to return to your work.
3. In **Coauthor**, choose Bodyweight and generate a sample. Swap an exercise for Lat pulldown and preview the week. Review should call out the change in equipment.
4. Choose **Missing station link** and open the sample Strength foundations week. Use the review action to find Seated row. Link it to NE-12 or select manual entry. Review again.
5. Choose **Alex · Change program**. Preview a replacement and return to the editor before confirming. Alex’s existing assignment stays active. A new copy with the same name is marked as a new version.
6. Choose **Draft save error**. The first save fails. Retry with the same targets, then confirm once. Try **Empty program library** for the first-program experience.

7. Confirm an assignment and return to Library. Reopen the draft, change a set count and save it. The assigned program should still show the earlier total.

Changing the example or choosing **Restart example** resets the workspace. All names, program settings and exercise targets are fictional examples.

## Verification boundary

Automated interaction checks covered all three starting points, switching and restoring drafts, moving sessions, preserving source and assigned copies, all 81 simulated brief combinations, equipment mismatches, missing links, assignment confirmation and save retries. Browser layout and physical devices remain unverified. The prototype uses sample data and simulated generation. It has no connection to live member records or messaging.

[Staff review](Staff%20review.md) · [Workout flows](Workout%20flows.md) · [Scan review](Scan%20review.md) · [Navigation map](Navigation%20map.md#gym-staff) · [Screen inventory](Screens.md#gym-operations)
