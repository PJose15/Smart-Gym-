# Phase 28 · Editing, validation and confirmation

[Phase 27](States%20review.md) established Continuity for loading and partial data, First Step for empty states and Lifeline for recovery. This phase applies those decisions to a common problem across the product. People need to find an edit control, correct a mistake without starting over and know when a change will affect someone else.

The [original review](UX%20review.md#visual-and-interaction-quality) flagged program titles that depended on clicking text and settings labels that were disconnected from their fields. The [screen review](Screens.md) also called for keeping the member, gym and current assignment visible during a change.

## Three alternatives

| Design | How it works | Best fit | Trade-off |
| --- | --- | --- | --- |
| **Inline** | Each row has an Edit button. An expanded field offers Done and Cancel. A preview switches between the saved and proposed versions. | A familiar setting or a single change to a private draft | Several related edits can take more taps. |
| **Sequence** | The member or staff user works through three questions with a visible list of answers. Earlier choices remain editable. | New programs and longer forms with dependent fields | Slower for a single familiar preference. |
| **Checkpoint** | A comparison places saved and proposed values side by side. Select Edit beside the difference, inspect the effect, then review. | Member assignments and changes with consequences for another person | Adds reading and a separate decision. |

**Approved direction** — Use Inline for quick edits, Sequence for longer forms, and Checkpoint for important confirmations. In one staff journey, Sequence can prepare a program, Inline can correct a single detail and Checkpoint can review the assignment.

## Examples to compare

| Example | Trial |
| --- | --- |
| Schedule a program | Choose Upper / lower for eight weeks. Compare the current and proposed schedules. The four training days produce 32 sessions. Confirm for Alex only after reviewing the date and trainer. |
| Workout preferences | Try 10 seconds, then 120. Switch the display to kg and compare the 95 lb machine label with the approximate equivalent. Save and undo. |
| Edit a program draft | Rename the program. Change the number of training days and inspect the preview. A saved Library draft stays separate from assigned copies. |
| Missing details | Supply a name and duration. The weekly schedule remains intact while each error is corrected. |
| Leave with unsaved edits | Keep editing to recover 120 seconds and kilograms. Alternatively, discard and return to 90 seconds and pounds. |
| Save failed | The proposed values remain available for another attempt or revision. Retrying once produces a single simulated change. |
| Another coach made a change | Compare Sofía’s newer schedule with the proposal. Keep her version or review a replacement before deciding. |

The three layouts share the same draft. Switching languages or designs preserves entries. Choosing a different example or restarting resets the practice data. Done closes the field editor. Saving a draft and scheduling it for a member are separate actions. The [program builder](Program%20review.md), [workout preferences](Profile%20review.md) and [staff workspace](Staff%20review.md) retain their earlier roles.

## Verification and scope

All seven examples were exercised in each design. Scripted interaction checks covered invalid entries, field cancellation, keyboard shortcuts, draft recovery, undo, review, duplicate confirmation, English and Spanish labels, and a simulated concurrent edit. A second run exercised 2,688 actions with state restoration. The labels, dates, field limits and member records are illustrative design choices. Browser layout, screen readers, touch behavior and live saving still need verification.

The preview uses fictional records. It does not assign workouts, update accounts or contact a gym.
