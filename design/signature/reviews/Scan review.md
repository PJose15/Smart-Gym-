# Phase 7 · From scan to first saved set

Signature and Performance remain the foundation. Community opens in Rally, uses Pulse for social interactions and leaves League optional. The central Scan action belongs to the workout flow. Members can get to their first set without joining a challenge or sharing anything.

## The decision

A member scans NE-04 at Studio Norte. What should appear first? All three designs use the same lat pulldown, editable example values and account confirmation. In a wide view the station appears beside the next screen. In a narrow view the back control returns to the station.

| Design | First interaction | What to try | Tradeoff |
| --- | --- | --- | --- |
| Express | Enter weight and reps immediately. Verify the account at the first save. | Change the weight, start sign-in, return to the draft and verify. | The member can start quickly. They need to know before typing that saving requires sign-in. |
| Guided | Explore the grip, machine setup and weight label on an interactive diagram. | Tap each numbered point, then switch to the seated row. Try skipping the guide. | An unfamiliar machine gets context. Familiar machines need a direct route to logging. |
| Personal | Pick a goal, setup preference and unit. | Choose Muscle and kg. Pick I know it, save a set and check the recap. | Preferences have an immediate effect. A required questionnaire would delay the first set. |

**Approved direction** — Open Express for a recognized station. Place Guided next to the station name and offer Personal after the first confirmed save. If the member asks for setup help, open the guide on a new station. If a workout is already in progress, offer Resume before starting anything new.

## Keep the member’s place

- **Scan and fallback.** A machine link and the in-app scanner should reach the same gym and station. Show code, name and gym together. If the camera is unavailable, accept the printed code or a machine name. Keep an unexpected gym separate until the member deliberately switches.
- **Account check.** Keep the draft through authentication. Show the intended station, weight and reps before confirmation. Recheck membership and machine access before saving. Leave personal history hidden until sign-in succeeds in production.
- **Focus and Logbook.** Preserve direct numeric entry, weight steps, units, effort and Use again. Show the source of a suggested value. New members see clearly labeled samples in this concept. Production should start with blank fields unless a real plan or prior set supplies values.
- **Flex.** Switching stations keeps the existing workout and each station’s draft. Editing a saved set updates the same entry.
- **Save status.** Confirmed, queued and failed are separate states. Only confirmed sets contribute to the displayed volume. A queued set has one identity across reconnection and retries. The prototype handles one pending set at a time. Production should support continued logging offline with a separate identity for each set.
- **Personal.** Strength highlights the heaviest load, Muscle highlights total reps and Fitness counts distinct stations. These are proposed recap choices. A goal never changes the weight entered by the member.

## Repeatable checks

1. Start with **First visit**. Log 95 lb × 10. With **Expired text code**, request a new demo code and verify. The first confirmed session total should be 950 lb.
2. Try **Camera unavailable** and search for NE-12. Try **Wrong gym** and choose a Studio Norte station. Neither route should create a set by itself.
3. With **Returning member**, compare the 95 lb plan to the previous 90 lb set. Tap Use again and add 5 lb. With **Active workout**, resume the same session at set two.
4. Under **Sign-in expired**, change a number, return from verification, and check the draft. Switch machines and return to the original one.
5. Select **Offline at save** before saving. Reconnect and sync once. Repeat with **Failed save** and retry. Confirm the count increments once. Edit the weight and check that volume changes without adding a set.

Changing the starting example restarts all three designs. Switching designs preserves each one’s progress. The save selector affects the next save in each variation.

## Verification

Simulated interaction checks covered the three designs, eight entry conditions, all three save outcomes, unit conversion, draft preservation, retry and duplicate actions, editing, navigation and goal-specific recaps. These checks ran against the interaction logic. Browser rendering, physical phones, real camera permissions, SMS delivery, live authorization and durable offline storage remain unverified.

Measure the project’s under-90-second target on phones with real gym labels. Time first scan to the first confirmed set separately for new and returning members. Record time spent waiting for verification, use of manual lookup, selection of the wrong station and duplicate sets. Record offline saves separately so a delayed connection is visible.

[Community review](Community%20review.md) · [Workout flows](Workout%20flows.md) · [Navigation map](Navigation%20map.md) · [Screen inventory](Screens.md#start-log-and-finish) · [UX findings](UX%20review.md)
