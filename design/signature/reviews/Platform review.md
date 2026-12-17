# Phase 13 · Platform administration

Phase 12 established Pathway for registration and subscriptions, Launchpad for gym setup and Batch for importing equipment lists. Once several gyms are operating, platform administrators need to distinguish a service problem at one location from a decision affecting every account.

## Three dashboard options

| Opening view | First question | Try it | Trade-off |
| --- | --- | --- | --- |
| **Command** | Which service needs attention first? | Open the workout sync issue at Studio Norte. Acknowledge it, then run the simulated recovery check. | Makes unresolved incidents visible alongside the platform totals. Detailed account work takes another step. |
| **Atlas** | Which gym or member needs help? | Filter to active gyms, choose Bahía Club and look up Alex Rivera. Compare the results across all gyms. | Keeps the location and account together. Cross-gym service status sits in the operations menu. |
| **Ledger** | What changed in subscription revenue and AI spend? | Select November and December, inspect the plan breakdown and compare daily with monthly AI spending. | Keeps periods and units visible. Operators must open Errors for details of a service problem. |

**Approved direction** — Command opens the platform dashboard. Atlas handles gyms and members. Ledger covers subscription revenue and AI costs. Agents, Features and the change log stay available from every view. On narrow screens these destinations are in Menu.

## How the nine screens fit together

| Reviewed screen | Proposed behavior |
| --- | --- |
| Overview | Keep affected services separate from the counts of gyms, members and subscription revenue. |
| Service health | Show the last check time and route each affected service to its incident. |
| Errors | Show the gym, timestamp and impact first. Acknowledging an incident leaves it open. A successful simulated recovery check moves it to Resolved. |
| Gyms | Keep status filters, location and plan visible. Review price, capacity and scope before confirming a change. |
| Members | Preserve the query when returning from a gym record. Display each member’s gym and ID with their name. |
| Billing | Use a dated monthly recurring revenue snapshot in USD. Exclude trial gyms. Keep prior months unchanged when testing a current plan change. |
| AI costs | Compare each day or month with the budget for that period. Show spend by use. |
| Agents | Separate configuration for future runs from historical outcomes. Show service delays in the related incident. |
| Feature flags | Show the current state, proposed state and affected gyms. Require an explicit choice and review before applying a change. |

## Checks worth trying

- **Two open incidents.** Acknowledge the Studio Norte issue. The count stays at two. Run the recovery check and confirm that Bahía Club is still listed.
- **All systems healthy.** Confirm that the urgent action disappears and resolved issues stay available.
- **AI budget exceeded.** The daily example exceeds its budget by $2.40 and the monthly example by $4.60. Daily spend is already included in the monthly amount.
- **Change fails once.** Change a plan, agent configuration or feature. The first attempt preserves the prior value and the proposed choice. Retry and inspect the change log.
- **Check the scope.** Turn on Weekly recap for Studio Norte. The five other gyms stay unchanged. Select all gyms and review the list of locations that would change. Cancel to keep the single-gym setting.
- **Check capacity.** Studio Sur exceeds the sample Studio plan limits. Changing a trial gym’s plan has no effect on current paid revenue.

Each dashboard keeps independent progress. Changing the example or selecting Restart example resets all three.

## Verification

The examples use six fictional gyms and eight representative member records. Dashboard totals represent the larger sample population. Pricing, budgets, incidents and execution history are illustrative. The prototype has no live connections. It cannot change subscriptions, run agents, update gym accounts or release features.

Automated interaction checks covered all nine screens, recovery, duplicate names, historical totals, budgets, one-gym and platform-wide changes, cancellation, failed saves, retries and state restoration. Browser layout, physical devices, real permissions and live integrations remain unverified.

[Platform screen inventory](Screens.md#platform-administration) · [Navigation map](Navigation%20map.md#platform-admin) · [Approved gym setup](Gym%20setup%20review.md) · [Owner experience](Owner%20review.md)
