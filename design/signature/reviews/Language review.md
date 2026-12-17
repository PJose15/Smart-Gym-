# Phase 26 · Bilingual training and weight units

[Phase 25](Workspace%20review.md) established Rail for desktop navigation, Split for lists and records, and Dock for mobile workspaces. This round returns to the member’s workout. The [original review](UX%20review.md#implementation-order-after-selection) called for testing translated labels and mixed units. The [profile review](Profile%20review.md) placed the member’s preferences in Control.

Language, preferred weight unit and the label on a physical machine are three separate choices. A member can use Español and pounds, or English and kilograms. The exercise, set and selected weight stay in place when reading preferences change.

## Three approaches

| Design | What leads | What to try | Trade-off |
| --- | --- | --- | --- |
| **Locale** | The selected language and preferred units, with the machine’s actual weight beside a converted value. | Switch to Español while editing reps. Choose kg on the 95 lb station. The reading becomes approximately 43.1 kg. | The simplest view for familiar exercises. Equipment labels may use a different language. |
| **Bridge** | Both exercise names and an exercise finder. A coach’s original note stays visible beside an optional sample translation. | Search for remo, seated row, jalon or NE-04. Switch languages without leaving the selected exercise. | Easier to match a printed name to a translated routine. A second name adds visual density. |
| **Dial** | A selectable weight stack with the physical unit first and an approximate equivalent alongside it. | Choose a numbered plate, then switch from NE-04 to NE-05. Inspect both neighboring loads before committing. | Makes increments clear on unfamiliar equipment. It takes more space than simple steppers. |

**Approved direction** — Use Locale throughout the member app, Bridge for bilingual exercise discovery and optional coach-note translations, and Dial for equipment with unfamiliar units or increments. Keep permanent preferences in Control. Preserve quick changes during a workout.

## What stays consistent

- **Language** — This proposal uses English and Spanish for Puerto Rico. Exercise names, dates, controls, history and status text change together. The search recognizes unaccented input. A trainer’s original message stays intact.
- **Display** — The unit switch changes how the member reads a load. The original machine, weight and reps stay together. Larger text can be tested independently with Aa.
- **Equipment** — NE-04 uses 5 lb increments. NE-05 uses 2.5 kg increments. A 95 lb selection converts to about 43.1 kg. The member chooses 42.5 or 45 kg on the second machine and confirms. Cancel keeps the first station. Out-of-range values can be reviewed without silently selecting an endpoint.
- **History** — The preview computes totals from the original values before rounding for display. The mixed example contains 95 lb × 10 and 42.5 kg × 10. Together they give approximately 855.9 kg or 1,887 lb of volume. Both entries retain the original machine codes.
- **Continuity** — The three variants share one example. Language and unit changes preserve the active exercise, unsaved values, saved sets and rest deadline. A local set can be synced once. Undo returns its actual selection to the editor.

## Seven examples

1. **English · lb machine** opens the planned 95 lb × 10 set after 90 lb × 10 last time.
2. **Español · lb machine** keeps the equipment in pounds while the app uses Spanish.
3. **Prefer kg · lb machine** shows the chosen display unit and the actual machine value together.
4. **Switch to a kg machine** requires a physical selection before switching.
5. **Coach note in Spanish** shows the original and an optional English translation.
6. **Mixed-unit history** allows changing the summary unit and undoing the last set.
7. **Saved offline** starts with one local entry. Continue logging, then reconnect to check the count.

Selecting another example or restarting resets the practice session.

## Verification and limits

All seven examples passed interaction checks in each variation. The checks included bilingual search, changing preferences during rest, moving between stations, corrections, offline sync, restoring the session and completing a 12-set workout. A second check exercised 1,600 unit changes across 80 sample stack positions. A randomized walkthrough exercised 2,520 additional actions.

The labels and coach translation are proposed sample copy. They still need review with Spanish-speaking members and trainers. No automatic translation service is connected. The equipment ranges and station pairings are illustrative. Browser rendering, physical devices, actual machine markings and live synchronization remain unverified. The broader workout controls are covered in [Workout flows](Workout%20flows.md) and [Sync and recovery](Sync%20review.md).
