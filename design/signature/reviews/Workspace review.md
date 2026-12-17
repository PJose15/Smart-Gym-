# Phase 25 · Responsive workspaces

[Phase 24](Branding%20review.md) established Duet as the default member branding, Anchor during logging and Clubhouse as an optional gym homepage. This round keeps the approved member navigation and looks at the working screens for gym staff, trainers, gym owners and platform administrators.

The [product review](UX%20review.md#visual-and-interaction-quality) found a fixed 220-pixel gym sidebar and separate layouts for other roles. At 320 pixels wide, that sidebar alone would leave 100 pixels for the work area before padding. The comparison uses the same tasks and saved choices to show three ways to use the available space.

## Three approaches

| Design | Best fit | What changes with width | Trade-off |
| --- | --- | --- | --- |
| **Rail** | Moving among sections at a desk | A labeled sidebar starts at 700 px. Collapse it to icons for additional space. Below 700 px the header opens a menu. | The full list of destinations stays visible on a wide screen. Opening an individual record takes a separate step. |
| **Split** | Reviewing a queue of members or requests | At 680 px and above, the task list sits beside the selected record. Narrower layouts switch between the list and the task. The section tabs move to Menu below 610 px. | Keeps nearby work in view. A long name or a detailed decision can require more vertical room. |
| **Dock** | Working on the gym floor | A single task takes priority. The picture and action panel stack below 610 px. Five labeled destinations stay at the bottom of the layout. | Common actions are easy to find on a phone. Comparing the whole queue takes another tap. |

**Approved direction** — Use Rail for desktop navigation, Split for list and detail work whenever both panels fit, and Dock on phones. Keep the active role, gym and selected task visible during review. Use available space to change the layout. Preserve the member’s Performance navigation and each role’s previously approved dashboard.

## Practice tasks

| Role | Starting task | Other sections in this comparison |
| --- | --- | --- |
| [Gym staff](Staff%20review.md) | Choose a trainer for Maya Lee. Keep Full body basics assigned. | Check NE-04 before adding a label to the print list, assign Luis a program or plan a follow-up. |
| [Trainer](Trainer%20review.md) | Review Alex’s request for Friday. Saturday stays scheduled pending acceptance. | Schedule a check-in, save a message draft or pin a Journal topic. |
| [Gym owner](Owner%20review.md) | Assign an internal follow-up for Noah Torres. | Save an attendance report, review a homepage preference or schedule outreach. |
| [Platform admin](Platform%20review.md) | Assign a reviewer for a sync delay. The service incident remains open. | Route a second delay, schedule a gym review or decide on Weekly recap for one gym. |

Activity contains completed decisions with an undo action for the demo. The five navigation entries per role cover the tasks in this comparison. The [navigation map](Navigation%20map.md#shared-workspaces) retains the broader product destinations.

## What to try

1. In **Open tasks**, open Maya’s assignment in Rail, choose Sofía and select Review change. Switch to Split, then try the 390 px phone width and Dock. The draft and current program should stay intact.
2. **Draft in progress** restores a proposed choice. Return to the task list and use Drafts to locate it.
3. **Direct link to task** opens the second task inside its own section. Return to the list and check the active section.
4. **Long names** uses a longer gym and member name. Check the menu, header and review at 320 px.
5. **Save fails once** keeps the first proposed change. Retry and check for a single entry in Activity.
6. **Queue unavailable** shows a retry action while the list is unavailable.
7. **All caught up** keeps completed work available in Activity. Undo a change to reopen its task.

The designs share the current role’s practice session. Switching roles keeps each queue separate. Changing the example or choosing Restart example resets all four roles. Width presets are capped at the space available in the conversation. The displayed pixel count gives the effective preview width.

## Verification and limits

Interaction checks covered seven examples, three designs, four roles and all sixteen practice tasks. Simulated width changes tested layout selection, draft preservation and review continuity. A randomized walkthrough exercised 2,912 additional actions. These checks did not verify rendered appearance, touch reach, real device resizing or screen readers.

All tasks, approvals, retries, QR checks, reminders and changes use fictional records. The role selector is for comparison only. No live permissions were tested. Nothing is sent, printed or written to a gym account.
