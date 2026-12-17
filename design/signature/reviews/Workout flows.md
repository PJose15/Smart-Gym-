# Phase 3 · The workout experience

**Decisions carried forward** — Signature styling and Performance navigation. Home introduces the day, Train holds the program, Scan opens a station, Progress tracks results, and Profile holds preferences. The active workout has its own controls. Plan returns to the member tabs and keeps the session open.

**Decision for this round** — What should a member see between two sets? Each option uses the same four exercises, targets, prior values and saved-set rules.

| Option | What stays in view | What to watch for |
| --- | --- | --- |
| Focus | One exercise, large weight and rep controls, then a dedicated rest timer. | Can a member check the last set and adjust rest with one hand? Switching stations involves opening the plan. |
| Logbook | All three sets, previous values and an editable current row. Rest runs below the controls. | Can a member correct a saved set without adding a new one? Check whether the planned and completed rows are distinct enough. |
| Flex | Four stations with individual set counts. Marking one busy moves to an available exercise. | Can a member return to a skipped station without losing a draft? The station list leaves less room for numeric controls. |

**Approved direction** — Start with Focus. Keep a Session log for corrections and a Machine busy action for switching exercises. If people frequently compare rows during rest, try Logbook as the default instead. If the gym is often crowded, test Flex first on a busy day.

## Try the same tasks

Changing the example loads that situation in all three designs. Each keeps its own edits as you switch between them. Restart example clears the current practice runs.

| Example | What to do | What should happen |
| --- | --- | --- |
| First set | Raise 90 lb to 95, keep 10 reps and log. Undo, correct and log again. | One set remains and contributes 950 lb. Rest starts from the new save. |
| Resume session | Open Plan, look at Progress, then return to the workout. | Four sets remain. The active set is the second set of seated rows. |
| Machine busy | The pulldown station is occupied. Log a seated row, skip rest and return to lat pulldown. | The seated row remains saved. The pulldown counter starts at zero. |
| Final set | Log the prefilled cable curl. Review the workout before finishing. | Twelve sets total 7,260 lb. Correcting one curl set from 25 to 30 lb for 12 reps changes the total to 7,320 lb with 12 sets. |
| Offline | Log a set, then switch to Online. | The set counts once while waiting. Reconnecting clears the pending status. |
| Save error | Change the reps, log, then retry. | The first attempt keeps the values and adds zero sets. The retry adds one. |

## Fixes to carry into implementation

1. **Separate Start, Resume and View plan.** On the reviewed web version, multiple actions open the same program page. Start should open the relevant station when known. If the machine is unknown, offer Scan and manual selection. Resume should restore the unfinished session and draft.
2. **Preserve the difference between history and a target.** The previous 90 lb is a starting value. The proposed 95 lb target stays visible until the member chooses what to log. Support direct entry, remembered units and the actual increments available on each machine.
3. **Distinguish three save outcomes.** A saved or queued set advances once. A failed write leaves the member on the same set. Carry pending status through review and reconcile by a stable set identifier. Confirm records after sync.
4. **Make corrections safe.** Undo restores the most recent values. Editing a saved set replaces that set and updates volume. Finishing early shows the remaining count and requires a separate confirmation.
5. **Keep sharing private by default.** Review the workout first. A sharing preview needs a separate, deliberate publishing step in the live app.

## Verification boundary

The examples use fictional data. The prototype simulates a scanner, offline queue, failed writes, reconnects and sharing. The exercise photos are brand imagery. Weight adjustments use 5 lb or 2.5 kg for comparison.

Interaction checks covered each mode, all 12 sets, edits, rest, busy stations, unit conversion, recovery and completion. Phone layout, actual gym equipment, network interruptions and production saves still need device testing. Useful measures include time to first saved set, duplicate sets, missed stations and how often someone can fix an entry without help.

[Navigation map](Navigation%20map.md) · [Signature design notes](Signature/Design%20notes.md) · [Source findings](UX%20review.md)
