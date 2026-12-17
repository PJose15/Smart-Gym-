# Phase 30 · One connected workout

[Phase 29](Search%20review.md) established Jump for quick searches, Refine for directories and filtered lists, and Pins for favorites and recurring tasks. This review follows a member from Today through a workout and back to Progress. It brings earlier decisions together in one practice session.

The [original review](UX%20review.md#2-make-starting-a-workout-different-from-reading-the-plan) found that several web actions opened the program. In this proposal, View plan opens a read-only preview. Start workout opens the linked machine. An active session takes priority over starting a second workout.

## Three variations

| Approach | Interaction | Best fit | Trade-off |
| --- | --- | --- | --- |
| **Direct** | Start from the workout photograph, log in Focus, then rest. A return button on other tabs opens the same set. | Repeat visits with a known plan and machine | New visitors may need a separate setup check. |
| **Walkthrough** | A four-step guide follows the member through the plan, station check, logging and review. The initial station check can be skipped on a familiar workout. | A first visit or unfamiliar station | Labels and explanations take more space during repeated sets. |
| **Companion** | Keep the session controls available beside the plan, Scan, Progress or Profile. On narrow screens the content stacks. | Checking a target, switching machines and moving between tabs during rest | More controls remain in view. A focused workout should still be available. |

**Approved direction** — Use Direct for everyday workouts, Walkthrough for first visits and unfamiliar machines, and Companion for active workouts. Keep one workout behind all three and retain the approved Performance navigation.

## Eight starting points

| Example | What to try |
| --- | --- |
| Today · Full workout | Compare View plan with Start workout. Log all twelve sets with the sample targets. The resulting recap has 132 reps and 7,310 lb of volume. |
| First QR scan · One set | Check the sample station. Change weight, open the demo sign-in and return to the draft. Sign-in alone saves no set. |
| During rest · Check Progress | Change variations, open Profile and return before the countdown ends. Companion keeps rest controls in reach. |
| First machine busy | Move NE-04 to the end. Start at NE-12 and return to the original station without losing the draft. |
| Interrupted · Four sets saved | Check that the next seated row opens at 85 lb for 10 reps. The four existing sets stay intact. |
| Save failed · Retry a set | Retry the draft. The failed attempt has no volume or rest time. The successful retry counts once. |
| Last set · Review and finish | Log the last curl. Change the first pulldown from 95 to 90 lb in Review sets. The total falls by 50 lb and the 10-rep record disappears. |
| Last set · Offline | Log, finish on the device and reconnect. The weekly goal advances from three to four once. A private highlight preview becomes available after confirmation. |

Switching designs keeps the same workout. Restarting or changing examples resets the practice session and preserves language and weight-display choices. The machine markings are in pounds. The optional kilogram display is approximate. A scan can also be simulated by looking up a planned machine by code or name in English or Spanish.

## Earlier decisions carried forward

- [Home](Home%20review.md), [Train](Train%20review.md) and [Scan](Scan%20review.md) provide different ways into the same session.
- [Workout logging](Workout%20flows.md), [machine switching](Machines%20review.md) and [recovery](Sync%20review.md) keep drafts separate from saved sets. The rest deadline continues during a detour.
- [Recap](Recap%20review.md) and [Progress](Progress%20review.md) distinguish local totals from confirmed results. A correction replaces one entry. Sharing is optional and the preview cannot publish anything.

## Verification and boundaries

Scripted checks exercised all eight examples in every design, including three full workouts, plus 2,640 randomized actions. Separate checks verified an entire offline workout, corrections, one-time reconciliation and a timer restored after a delay. Browser layout, real devices, accessibility, live authentication, camera scanning, network storage and the time from a physical scan to a saved set remain unverified.

All examples use fictional data. The first visit starts with a simulated QR result and example values. The comparison covers a single workout. No account, workout or social post is created in the product.
