# Next Era Fitness · Signature variations

All three concepts keep the NEXTERA FITNESS wordmark, charcoal surfaces and crimson actions. They use the same workout and fictional records so changes in emphasis, layout and motion are easier to judge. These are preview specifications. The production code remains untouched.

## What carries over from Velocity

**A returning member can log an unchanged set in one tap.** The last weight and reps are already in the controls. Tapping **Use again** restores those numbers after an edit. Only **Log set** records a set. The member can change either number, add an effort rating or adjust the rest timer without leaving the screen.

For example, after 90 lb × 10, the next target is 95 lb × 10. Tap the weight plus once, then Log set. The saved row shows 95 lb × 10 immediately. The rest timer starts with Undo, time adjustment and Skip rest available. The next set opens with 95 lb × 10 ready. The separate account sign-in flow stays in the QR preview.

## Three choices within Signature

| Design choice | Editorial | Kinetic | Precision |
| --- | --- | --- | --- |
| First impression | A full-width training photograph and a short serif headline. | Red duotone photography, large condensed type and a clear start button below the exercise order. | A red line graphic, weekly goal, set count and readiness. |
| Display type | Iowan Old Style with Georgia fallback. Italics distinguish the daily title. | Avenir Next Condensed with bold italic headings and numerals. | Helvetica Neue with tabular, monospaced numbers. |
| Set entry | Centered numbers between round controls, with history first. | Left-aligned numbers and large paired controls on the right. | Two aligned tiles with adjustment marks and a segmented set gauge. |
| Rest | A thin ring around a serif countdown. | A wide segmented bar under a large timer. | A calibrated arc with ticks and a digital timer. |
| Motion | 430 ms base. A slow reveal on photography and a short fade on a changed number. | 210 ms base. A diagonal reveal, quick number change and fast confirmation. | 330 ms base. A line sweep, moving tick marks and a smooth progress arc. |
| Staff views | Serif headings, separated figures and side-by-side list and detail. | Attention queue above summary figures with horizontal navigation. | Selected rows, a compact activity chart and a dashboard with measured spacing. |
| Trade-off | Photography needs consistent crops and contrast. Widely separated controls require more thumb travel. | The right-hand control cluster can be less convenient for left-handed use. Condensed type needs testing with long labels. | More information competes for attention. Missing readiness data needs a clearly labeled fallback. |

The preview uses local font stacks. Select and license matching fonts for both web and native before implementation. Keep body text in a readable sans serif. Preserve the existing support for kg, lb, machine-specific increments and direct numeric entry in the finished app. The comparison uses lb and a short optional effort scale.

## What to try

1. Use **Play motion** on Workout & logging. The demonstration restores 90 lb × 10 from history, raises it to 95 lb and logs a set. It returns to your previous preview state automatically.
2. Try an offline save, undo it, then test Save error. Only a failed save should offer a retry.
3. Open **Finish & rewards** and replay the record celebration. Toggle sharing to see the post preview. Nothing is published.
4. Open **Trainer** or **Gym owner** and select a member. Compare how each design groups the reason, context and next action.
5. Check **Progress & profile**, **First QR scan**, **Gym management**, **Platform admin** and **Gym setup** for consistency.

## Approved combination

Use **Editorial** photography and typography for the brand, **Kinetic** for logging and **Precision** for performance analytics. Keep body copy, icons and navigation consistent. Reserve a **Precision** gauge for the rest timer if it makes the remaining time easier to read.

The scripted motion is for comparing transitions. Manual controls update immediately. Keep nonessential animation off when reduced motion is enabled. In production, time from submission to confirmation must reflect the actual result, including pending, saved offline and failed writes.

[Image sources and prompts](Photography.md) · [Original product review](../UX%20review.md)
