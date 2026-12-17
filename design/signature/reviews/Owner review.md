# Phase 11 · Gym owner experience

**Approved direction** — Overview opens the owner dashboard. Rhythm handles attendance analytics and equipment usage. Outreach manages member retention and hands confirmed follow-up tasks to Dispatch.

The approved staff workflow stays in Dispatch, Roster and Floor. Programs opens in Library, with Canvas for editing and Coauthor as an optional starting point. This round covers the owner dashboard, gym subscription and member-facing identity.

## Three starting points

| Design | Owner’s question | Try it | Trade-off |
| --- | --- | --- | --- |
| **Overview** | How did today go, and what needs me? | Open the busiest hour, return to the dashboard and select member follow-ups. | Shows the main decisions together. Comparing hours requires opening attendance. |
| **Rhythm** | When do members start sessions? | Compare Today with 7 days and 28 days. Select a morning hour, inspect its first stations, then jump to the peak. | Makes patterns easy to inspect. A new gym needs a useful starting point before it has activity. |
| **Outreach** | Who could use a check-in, and who will handle it? | Select Noah Torres, choose a teammate and date, then review the staff reminder. Try editing or undoing it. | Makes follow-up ownership visible. Attendance and setup move to shortcuts. |

Owners open Rhythm from attendance or the busiest hour and Outreach from the follow-up count. Billing and gym settings stay available in each view.

## How to compare

The three designs start with the same sample information and keep their own changes. The task selector opens the same task in all three. Dashboard returns to the starting point for the current design. Changing the example or selecting Restart example resets all three.

1. **Evening at Studio Norte** shows 104 session starts by 8 PM, compared with 92 last Tuesday. The busiest hour today was 5–6 PM with 16 starts. The seven-day peak was 6–7 PM with 96 starts. These are totals for different periods. Each period is compared with its own baseline.
2. **Just opened** has no activity or visit history. Add the sample station, check its QR destination and approve the member preview. The checklist should reach four completed steps.
3. **Follow-ups scheduled** opens with three reminders and none due. Choose a scheduled reminder, change its date, then cancel or undo. The original date should remain.
4. **Save error** fails the first reminder or branding save in each design. The draft should survive. Retry once and check the result.

## Decisions to carry into implementation

- Count each session in its start hour, using gym local time. Session totals and current occupancy are different metrics. The first-station breakdown counts each session once.
- Use last recorded activity as the reason for a follow-up. The eight-day threshold is an example for comparison. A gap in visits does not predict cancellation. Keep private coaching notes out of the list.
- Confirm the staff assignee and due date before creating a reminder. Contacting a member would require a separate action.
- Show current tier, usage and trial dates before an upgrade. Label any handoff to an external payment provider. Tier names, limits and dates in this comparison are fictional.
- Let owners preview the wordmark, action color and machine guide before saving. Hiding custom branding retains the location name. The logo choices and demo video indicator illustrate the member experience.

## Verification

Automated checks exercised the three dashboards, four scenarios, all 14 hours across three ranges, review and undo, saved state, failed saves, the setup checklist, plan comparison and identity previews. Browser layout, physical devices and live integrations remain unverified. The example uses simulated records. It cannot contact members, update staff queues, verify a real station, change a subscription or publish gym settings.

[Owner screen inventory](Screens.md#gym-owner) · [Owner navigation](Navigation%20map.md#gym-owner) · [Staff workflow](Staff%20review.md) · [Approved programs workspace](Program%20review.md)
