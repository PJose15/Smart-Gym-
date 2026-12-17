# Phase 23 · Motion, feedback and accessibility

[Desk, Portfolio and Journal](Trainer%20review.md) are approved for the trainer workspace. This round revisits the [visual and interaction review](UX%20review.md#visual-and-interaction-quality) and applies the [Signature direction](Signature/Design%20notes.md) to moments shared by several screens.

The review found that some secondary text was difficult to read and that rewards could cover rest controls. This comparison asks how quickly someone can tell what happened, whether the action was saved, and what they can do next.

## Three approaches

| Design | What the member sees | What to try | Trade-off |
| --- | --- | --- | --- |
| **Tempo** | A quick change in the result, an inline save label, a set log and a segmented rest timer. | Start the timer and lower the next weight. Skip rest and log the next set. The first set stays at 95 lb. | Fast between sets. A record is easy to miss during a busy workout. |
| **Ovation** | A photograph, serif headline and medal for a confirmed personal best or weekly goal. Regular saves get a shorter response. | Compare the 95 lb and 90 lb sets. Return to the result and replay it at half speed. | Gives milestones room. A routine action needs much less emphasis. |
| **Clarity** | A persistent confirmation with an icon, explicit status, set history and correction controls. A change of tone replaces movement. | Edit 95 lb to 90 lb and save. Check that the best label disappears and volume changes to 900 lb. | Easier to verify and correct. The additional detail uses more space. |

**Approved direction** — Use Tempo for everyday responses, Ovation for confirmed milestones and Clarity for status wording, legibility and display controls across every role. Keep the layouts selected for each earlier phase. Feedback belongs beside the action it confirms.

## Behavior to carry forward

- **Workout** — Logging a set makes the new row, corrections and rest controls available at once. Changing the upcoming weight preserves the previous set and the running clock. [Workout logging](Workout%20flows.md) remains the full editor.
- **Sync** — A local save and a failed upload have separate labels and recovery actions. Only confirmed data can earn a record. A retry updates the same set. See the [sync review](Sync%20review.md).
- **Achievements** — The member can compare a confirmed record or open a workout from a completed week. Sharing stays optional in [the workout recap](Recap%20review.md).
- **Coaching** — A request, a proposal and the final schedule have distinct confirmations. A coach’s reply leaves the current appointment in place until the member decides.
- **Display** — Larger text, high contrast and reduced motion apply across all three variations. The system preference for reduced motion takes priority. Text and icons communicate the result even when motion is off. The clock keeps counting independently.
- **Timing** — Tempo uses a 210 ms base, Ovation 430 ms and Clarity 160 ms. Individual accents can run longer. Half speed changes only visual timing. Rest, sync and correction actions never wait for a motion effect.

## Seven examples

1. **Personal best** starts at 95 lb × 10 on the NE-04 lat pulldown, up from 90 lb × 10. Undo returns the set to an editable draft.
2. **Regular set** uses 90 lb × 10. Compare how little feedback an everyday action needs.
3. **Saved offline** keeps the set on the device. Reconnect to confirm it and qualify for the record.
4. **Sync failed** keeps the entry available during rest. Retry once and verify one set in the log.
5. **Rest complete** opens set two with the last weight and reps ready to change.
6. **Weekly goal reached** covers Dec 9–15. Review Pull day to see 12 sets, 132 reps and 7,310 lb over 42 minutes.
7. **Coach reply** offers to move Push day from Saturday, Dec 19 to Friday, Dec 18. Review the proposal, then confirm Friday or keep Saturday.

The example picker and Restart example reset the practice data in all three designs. Each design keeps its own changes until then. Replay feedback repeats the visual response without recording another action. Initial rest timers are paused for comparison. Logging a new set starts a 90-second timer when another set remains.

## Verification and limits

The seven examples passed interaction checks across the three designs. Tests covered replay, half speed, display settings, timers, edits, retries, workout totals, date decisions and restored progress. A separate randomized walkthrough exercised 5,159 actions. Calculations for the default palette gave 9.72 to 1 for secondary text on the panel and 5.23 to 1 for white text on the crimson action.

Browser rendering, perceived motion, text over photographs, assistive technology and physical phone layouts still need visual and device testing. The comparison uses fictional records, pounds, five-pound adjustments and a single exercise. Uploads and coaching replies are simulated. No workout, schedule, preference or message reaches a live account.
