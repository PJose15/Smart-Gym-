# Phase 19 · Workout reliability and recovery

The [original review](UX%20review.md#1-tell-the-truth-about-saved-sets) found a path where the app can queue a set and still ask the member to try again. Phase 18 established Signal, Timeline and Digest. This round explores the experience behind a pending workout in Signal, starting with the moment a member logs a set.

## Three ways into the same workout

| Design | Member question | Try it | Trade-off |
| --- | --- | --- | --- |
| **Flow** | Can I keep lifting? | Log the third seated row offline. Skip rest, log a face pull and reconnect. | Keeps the next set in reach. A member opens the saved-set status to inspect one entry. |
| **Queue** | Which sets reached my account? | Choose Waiting and correct the last seated row. Check both volume totals before and after reconnecting. | Makes every set easy to verify. The detail takes more attention during a workout. |
| **Restore** | Where did I stop? | Compare the draft with the last logged set, resume and check the numbers. Pause again to review an early finish. | Helps after an interruption. A checkpoint on every set would slow down routine logging. |

**Approved direction** — Use Flow for workout logging within Focus. Open Queue for sync and corrections from the save status, Logbook or a pending workout in Signal. Offer Restore when someone returns to an interrupted session through Today, Train or Scan. Keep the familiar workout navigation in place.

## Rules for the experience

- **Saved on this phone** advances the workout and starts rest. Members can keep logging offline. The local volume includes each logged set once. Queue shows confirmed volume separately.
- **Synced** means the account has confirmed the current version. Editing one entry changes that entry’s volume. Reconnecting repeatedly leaves the set count unchanged.
- **Unconfirmed** means the connection dropped before a receipt arrived. Check the original set before sending anything again. Only offer Retry sync for the remaining work after a partial sync.
- **Couldn’t save** leaves the member on the same set. Keep weight, reps and effort. Retry save uses that draft once. There is no rest timer or volume increase until the save succeeds.
- **Resume** opens the next set with the selected values. A draft is separate from the last logged set. Finishing early shows the actual count and warns about an excluded draft.
- **Finish offline** keeps the recap available. Update Momentum and Milestones and enable optional Spotlight sharing only after confirmation. Nothing is shared automatically.

## Seven examples

1. **Lost signal mid-workout** begins with five logged sets, three synced and two waiting. The phone shows 4,350 lb and the account shows 2,750 lb. Reconnect without logging to see both reach 4,350 lb.
2. **Set couldn’t be saved** retains 85 lb, nine reps and Hard effort. Retry brings the total from five sets to six.
3. **Sync stops halfway** starts with four waiting sets. Reconnect to confirm two. Retry sync confirms the other two for seven logged sets.
4. **Confirmation lost** includes a fifth set that the sample account already received. Reconnect and the count stays at five.
5. **Workout interrupted** restores 85 lb for eight reps. Use last set offers 80 lb for ten. Neither choice logs a set by itself.
6. **Last set offline** finishes Pull day with 12 sets, 132 reps and 7,310 lb. Reconnect to advance the sample weekly goal from three to four workouts and confirm the lat pulldown record.
7. **Good connection** starts with three synced sets. Go offline, add a set and undo it. The draft returns with the same values.

Each variation keeps independent progress. Changing the example or choosing Restart example restarts all three practice sessions.

## Verification and limits

Automated interaction checks covered all seven scenarios, direct entry, retry, undo, corrections, reconnecting, recovery, early finish, recap totals and restoring preview state. A separate randomized walkthrough exercised 6,615 actions. Browser appearance and physical phones remain unverified.

The demo uses fictional data, sample durations, pounds and simulated saves. Before rollout, test closing the app while offline, low device storage, account changes, rapid double taps and a lost confirmation against a real account. Verify that each set keeps the same identity across edits and retries, that the correct account receives it and that a finished workout updates each goal once.

[Workout](Workout%20flows.md) · [Scan](Scan%20review.md) · [Home](Home%20review.md) · [Recap](Recap%20review.md) · [Notifications](Notifications%20review.md)
