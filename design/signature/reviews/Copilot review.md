# Phase 14 · Gym Copilot

Phase 13 established Command for the platform dashboard, Atlas for gyms and members, and Ledger for revenue and AI costs. This review returns to the gym team. Outreach identifies a possible check-in and Dispatch assigns it. Gym Copilot helps the assigned person decide whether a member needs a message and what it should say.

## Three starting points

| Design | First decision | Try it | Trade-off |
| --- | --- | --- | --- |
| **Inbox** | Which drafts need my attention? | Edit Noah’s draft, approve it and review delivery. Queue the message, undo it and choose Edit again. | Keeps review and editing together. The full visit history is one step away. |
| **Context** | Does a check-in still make sense? | Choose Visit after drafting. Compare 14 and 30 days, inspect Noah’s member record, then close the reminder or preview a welcome back. | Puts timing and evidence first. Reviewing several drafts takes more steps. |
| **Voice** | How should the gym sound? | Compare Warm, Direct and Upbeat. Change the length and coach sign-off. Preview for Maya, then compare against her current draft. | Useful for setting a consistent tone. Starting here every time adds work for staff who already like the gym default. |

**Approved direction** — Inbox opens the Gym Copilot dashboard. Context brings the selected member’s latest activity into follow-up decisions. Voice handles AI personalization and the gym’s writing defaults. Keep Activity available across all three views.

## From assignment to outcome

- **Outreach and Dispatch** keep the reminder, staff owner and due date together. Creating or assigning a reminder has no effect on member messages.
- **Context** shows the visit dates behind the reminder and a route to the relevant Roster record. The eight-day gap is an example used in the owner review. Attendance alone cannot establish why someone has been away.
- **Inbox** separates draft review, approval and delivery. The recipient and full message stay visible during confirmation. Editing an approved message withdraws approval. Canceling a queued message returns it to Approved. Delivered examples are read-only.
- **Voice** previews a proposed rewrite for one person. Comparing it preserves the current draft until staff choose to replace it. Saving a gym default applies to future suggestions for Studio Norte. It leaves existing drafts and approvals intact.
- **Activity** shows the latest actions and the current outcome for each member. Staff can reopen a skipped follow-up. A failed delivery retains the approved text and recipient for retry.

## Scenarios worth testing

1. **Today’s follow-ups** starts with three drafts. Approve one and check that it moves to Outbox. Inspect another member, return to the original and confirm that both drafts are intact.
2. **Visit after drafting** adds a check-in this morning. The earlier suggestion is on hold. Compare it with a welcome back, or choose No message needed. Reopening a skipped draft should preserve the warning.
3. **Delivery fails once** keeps the first attempted message in Outbox. Retry it and check Activity for a single successful delivery.
4. **All reviewed** shows one delivered message and two skipped reminders. Verify that only the skipped reminders can be reopened.

Each variation keeps its own changes. Switching the example or selecting Restart example resets all three.

## Verification

Automated checks covered navigation, draft editing, blank messages, recipient changes, visit ranges, approval, cancellation, simulated delivery, retry, reopening, tone and length changes, gym defaults and saved progress. Browser layout, physical devices and real permissions remain unverified.

The examples use fictional member records, preset copy and simulated delivery. No AI service, member account, staff queue or live gym setting is connected. Before implementation, confirm who may approve a message or set a gym default, how contact preferences are applied, and when delivery can still be canceled.

[Gym operations inventory](Screens.md#gym-operations) · [Staff navigation](Navigation%20map.md#gym-staff) · [Staff review](Staff%20review.md) · [Owner review](Owner%20review.md) · [Platform review](Platform%20review.md)
