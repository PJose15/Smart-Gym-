# Phase 4 · Progress and recovery

**Decisions carried forward** — Signature styling, Performance navigation, and Focus workout logging with Logbook editing and Flex station switching. The three designs below explore what happens after a member saves a workout.

**Approved direction** — Use Trends as the default Progress tab. Add one Milestones highlight when a confirmed best or weekly goal is reached. Keep Recovery one tap away from the main view. An exercise record should link to the session that earned it.

## Compare the designs

| Design | First thing a member can answer | Try it | Watch for |
| --- | --- | --- | --- |
| Trends | How much did I train, and what changed? | Select Volume, Sets or Workouts. Open a weekly bar, pick a workout and inspect the individual exercises. | Can a member tell the difference between the selected period and the individual week? |
| Milestones | What did I achieve? | Open the lat pulldown record, select an earlier point and open its workout. Change the weekly goal. | Does the member understand which number is a logged set and which is an estimate? |
| Recovery | Which areas have I trained? | Flip the body map, choose a region and open a contributing exercise. Compare that with today's check-in. | Can a member distinguish training volume from their readiness score? |

## Use the same example

The returning member's December 15 pull workout contains 12 sets. The first pulldown set uses the 95 lb target from Phase 3. Two more pulldown sets use 90 lb. All three contain 10 reps. The 95 lb set beats the prior best of 90 lb for the same reps.

| Exercise | Sets | Volume |
| --- | --- | --- |
| Lat pulldown | 95, 90 and 90 lb × 10 each | 2,750 lb |
| Seated row | 3 × 80 lb × 10 | 2,400 lb |
| Face pull | 3 × 35 lb × 12 | 1,260 lb |
| Cable curl | 3 × 25 lb × 12 | 900 lb |
| **Workout total** | **12 sets** | **7,310 lb** |

## Decisions to carry into implementation

1. **Give totals and charts the same date range.** The reviewed web page mixes lifetime totals with filtered charts. The proposed 4, 8 and 12 week views recalculate volume, workouts, sets, records and muscle totals from the same dated sessions. The sample uses seven-day periods ending on December 15. Label each range, weekly goal, calendar window and today's check-in separately.
2. **Show the evidence for a record.** Compare the same exercise and rep count. Treat a first workout as a baseline. Label the estimated one-rep maximum and show which set produced the estimate. The displayed preview estimate uses weight × (1 + reps / 30).
3. **Make offline status visible.** A locally saved workout can still be waiting to sync. Show the pending item separately, then update confirmed totals and records once. Try Workout offline and Sync now to see the 7,310 lb added once.
4. **Separate muscle activity and readiness.** The preview attributes each set to one primary region. Numbers and shading show set counts. Today's readiness comes from a separate fictional check-in. The first-workout state withholds the score. No recovery time or medical recommendation is inferred from the diagram.
5. **Keep the path back to the workout.** A selected week, calendar day, exercise or record should open its source session and retain the member's place when they go back.

## What was checked

Interaction checks covered all three layouts, date ranges, unit changes, chart selection, exercise history, record pagination, calendar navigation, body regions, first use, no history and a workout waiting to sync. The examples use fictional records. The body map, check-in and QR screen are design previews. Physical-device layout, real sync and production data remain untested.

[Phase 3 workout flows](Workout%20flows.md) · [Performance navigation](Navigation%20map.md) · [Source findings](UX%20review.md)
