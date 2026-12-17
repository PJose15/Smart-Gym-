# Phase 9 · Gym staff dashboard and daily operations

**Direction carried forward** — Passport is the member profile, Blueprint holds Training DNA, and Control manages settings and privacy. The staff workspace uses the same Signature typography, colors and motion. It gives staff their own navigation and keeps member settings separate.

## What should staff see at the start of a shift?

| Design | Opening view | Try it | What to watch for |
| --- | --- | --- | --- |
| Dispatch | Open tasks with the selected decision beside them | Assign Maya a trainer, then take the next open task. | Can someone see what still needs a decision without checking several lists? |
| Roster | A searchable member directory grouped by trainer | Filter to Unassigned, choose Maya and inspect the effect on trainer counts. Change Alex’s trainer and check the existing program. | Can someone change one relationship without changing another? |
| Floor | A visual machine library with a label status for every station | Select NE-04, test the destination and compare Express with Guided. | Can staff catch the wrong gym or station before preparing labels? |

**Approved direction** — Open the staff dashboard in Dispatch. Use Roster for Members and trainer assignments. Use Floor for Machines and QR labels. Keep Open work and Activity accessible from each view so a staff member can finish a task and pick up the next one.

## One sample shift

Studio Norte has six sample members, two trainers and four stations in this example. All three designs start with the same four tasks. The starting example resets all three designs. The task selector opens a matching screen in each design while keeping completed changes. Each design has its own shift activity.

1. **Assign Maya Lee.** Choose Sofía Rivera or Mateo Cruz. Inspect the proposed assignment, go back to change it, then confirm. Full body basics should stay assigned.
2. **Check NE-04.** Open the lat pulldown, choose Test member scan and compare Express with Guided. Verify Studio Norte and the station before adding the label to the demo print list. Verification and print preparation are separate actions.
3. **Assign Luis Vega a program.** Pick a plan and review the existing trainer before confirming. Mateo Cruz should stay assigned.
4. **Review Noah Torres.** The last visit was 12 days ago. Choose a date for a staff follow-up. This changes the example only and sends no message.

## Additional checks

- Choose **QR for another gym**. The preview should identify Studio Sur. Printing stays blocked. Correct the link, retest it, then verify the destination before preparing the label.
- Choose **Save error**. Confirm an assignment. The original relationship stays visible and the selected replacement survives. Retry once and check Activity for one successful change.
- Choose **All tasks complete**. Dispatch should show a clear queue. Completed items and the member and machine directories remain accessible.
- Use **Activity** to undo the latest change. The relevant status and open count should update together. A demo undo appears in the activity history.
- Search by member, trainer or program in Roster. A filtered group can become empty after a successful reassignment. Show all members restores the full directory.

## Design decisions for implementation

- Keep the gym, member or station and current assignment visible through review and confirmation. Show the old and proposed values side by side.
- Respect staff permissions separately from member sharing settings. This proposal omits private coaching notes, messages and individual lift records from the assignment list.
- Use already logged visits to explain follow-up tasks. Avoid implying a diagnosis or predicting that a member will cancel.
- Treat label verification as a check of the gym and station destination. It conveys no information about equipment condition or live occupancy.
- Give Members, Machines and Activity persistent destinations. Keep program creation, reporting, owner billing and platform administration in their respective workspaces.

## Verification boundary

The sample shift uses fictional data. Automated interaction checks covered the three dashboards, all four starting examples, search and trainer filters, assignments, program changes, simulated QR checks, print-list eligibility, follow-ups, undo and failed-save recovery. The label is an illustrative QR symbol. No real account, assignment, reminder, print job, message or gym record changed. Browser layout, device scanning, live permissions and concurrent staff edits remain unverified.

[Profile review](Profile%20review.md) · [Scan review](Scan%20review.md) · [Coaching review](Coaching%20review.md) · [Navigation map](Navigation%20map.md#gym-staff) · [Gym operations inventory](Screens.md#gym-operations)
