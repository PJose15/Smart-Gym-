# Phase 29 · Search, filters and shortcuts

[Phase 28](Editing%20review.md) established Inline for quick edits, Sequence for longer forms and Checkpoint for important confirmations. Before someone can edit a record, they need to find the right one. The [screen review](Screens.md) identified two specific risks. Trainers can lose their place after inspecting a member, and platform staff may see identical names at different gyms.

## Three approaches

| Design | What it does | Best fit | Trade-off |
| --- | --- | --- | --- |
| **Jump** | One search field across the current workspace, with matching items and a preview. A unique match opens with Enter. Duplicate names show the gym and member number. | A member knows the exercise, code or workout name. A staff member knows who they need. | Names and keywords can match more than one section. |
| **Refine** | Filter counts, removable filters and sorting stay with the result list. Returning from a record preserves the query, filters, sort and page when the page still exists. | Comparing options, finding clients due for follow-up and managing a roster. | Filters take more space, especially on a phone. |
| **Pins** | Direct shortcuts open one record. Saved searches repeat the query, filters and order against the current data. Recently opened items have a separate clear action. | A station used every week or a list checked every morning. | A first visit needs a useful way to browse before anything is saved. |

**Approved direction** — Use Jump for quick searches, Refine for directories and filtered lists, and Pins for favorites and recurring tasks. Keep the approved navigation and use the same search controls in existing destinations. Member searches stay inside the member experience. A trainer sees their own clients, staff see their gym, and Atlas can identify people across gyms.

## What to try

| Example | Interaction |
| --- | --- |
| Member · Across the app | Search for pull, open the workout and choose a station. Move the seated row to the front of today's lineup. Return to the same search. No set is logged. |
| Member · Spanish exercise | Compare remo, row, NE12 and NE-12. They lead to the same station. Switch between English and Spanish with the search intact. |
| Trainer · Follow-ups | Sort by longest since visit. Save the search, open Noah and move the check-in to tomorrow. Open the saved search again and check the count. |
| Staff · Unassigned members | Open Maya Lee. Choose a trainer, review the gym and member number, then confirm. The program stays in place. The filtered list updates. |
| Admin · Same name, two gyms | Compare Alex Rivera at Studio Norte, #1042, with Alex Rivera at Bahía Club, #3098. Select one explicitly, then browse that gym. |
| Member · No matches | Replace NE-99 with NE-12. A text search with no matches offers a new query. An overly narrow filter can be cleared separately. |
| Trainer · Reassigned client | Open Alex. The demo simulates a change in assignment, closes access and removes the shortcut and recent entry. |
| Member · First visit | Find a machine and pin it. The example starts without saved items, history or an assigned plan. |

The designs share a practice session. Selecting another example or restarting restores its sample data. The member experience extends [Finder](Machines%20review.md) and [Bridge](Language%20review.md). Trainer, staff and platform searches carry forward [Portfolio](Trainer%20review.md), [Roster](Staff%20review.md) and [Atlas](Platform%20review.md).

## Verification and limits

Scripted interactions covered all eight examples across the three designs, including alternate spelling, filter restoration, duplicate names, the assignment review, pinning and saved searches. An additional 2,160 actions tested navigation and state restoration. People, records, gym access and actions are simulated. Browser layout, physical devices, assistive technology, real permissions and live search performance still need verification.
