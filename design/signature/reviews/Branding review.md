# Phase 24 · Gym branding in the member app

[Phase 23](Motion%20review.md) established Tempo for everyday interactions, Ovation for achievements and Clarity for feedback and accessibility. In [the owner review](Owner%20review.md), the gym could already preview a logo and button color. This phase asks how much of that identity should follow members from Home to a machine and into a workout.

## The three approaches

| Approach | What members see | What to try | Trade-off |
| --- | --- | --- | --- |
| **Anchor** | The Next Era wordmark and crimson actions lead. A small gym mark identifies the location. | Change the gym color, open Studio Norte from the location label and start Pull day. | The workout stays familiar across locations. The gym has less room to express its identity. |
| **Duet** | A shared header pairs the two names. The gym color appears on Home, Scan and gym details. The logger keeps Next Era controls. | Switch the gym color to Sun. Compare Start workout with Log set. Open the station guide from Home. | Both identities are visible. The joint header needs extra space for long names. |
| **Clubhouse** | Home opens with the gym’s own cover, mark and Explore gym action. The gym color extends into primary workout actions. Next Era receives a smaller credit. | Open Explore gym, inspect the verified station, then compare the same set in Anchor. | The gym is easy to recognize. Frequent changes to workout colors could make controls harder to recognize across locations. |

**Approved direction** — Use Duet by default on Home and matched machine pages. Use Anchor while a member logs a workout and whenever a gym hides its branding. Let gyms opt into the Clubhouse cover and Explore gym on Home. Keep the Performance tabs and the same meanings for saved, pending and failed actions in every view.

## How to compare

The three variations share a sample gym, branding draft, member screen and training session. A design change keeps the same weights, reps, exercise and set count. On smaller displays, Edit branding reveals the owner controls. Member preview returns to the compact view.

- **Review changes** shows the saved identity and proposed draft on the same member screen. Select Draft to save the sample change. A failed save retains the draft. Undo save restores the previous identity.
- **Visibility** hides the logo and gym palette while retaining the location. Turning branding back on restores the chosen mark and color.
- **Color** offers five swatches and a custom color. The preview calculates contrast for black and white against the selected solid fill and uses the higher result. A light edge distinguishes very dark buttons and marks from the surrounding panel.
- **Member journey** supports Home, Train, Scan, Progress, Profile, gym details and the set logger. A QR label from a different gym stops at a location check. The owner’s branding choices do not determine which gym owns a station.

## Seven examples

1. **Studio Norte** compares a Pine monogram draft with a saved Crimson North mark.
2. **Bright gym color** uses Sun and black lettering. Try the custom picker and compare the lettering.
3. **Long location name** uses a longer Spanish gym name to test the shared header.
4. **No logo yet** uses text alone. Switch to a sample mark and compare.
5. **Branding hidden** shows the shared Next Era fallback in all three designs.
6. **Save fails once** keeps the draft and previous identity separate through a retry.
7. **QR from another gym** compares Costa Fitness with Studio Norte before a simulated rescan.

Changing the example or choosing Restart example resets the shared practice session.

## Verification and limits

Interaction checks covered all seven examples in every design, all five member tabs, changes during a workout, the 12-set summary, failed saves, undo and restored state. An additional randomized walkthrough exercised 1,960 actions. The color calculation was checked on 4,096 evenly sampled RGB combinations. These calculations apply to solid fills. Text over photos, real logos, browser rendering, assistive technology and physical phone layouts still need visual and device testing.

The gym identities, sample marks, scan results and training data are illustrative. The comparison uses preset artwork and a native color picker. It does not upload logos, use the camera or save to a live gym. Workout controls illustrate branding during a session. The full rest and sync flows remain documented in [Workout logging](Workout%20flows.md) and [Sync and recovery](Sync%20review.md).
