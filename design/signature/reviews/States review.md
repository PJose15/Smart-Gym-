# Phase 27 · Loading, empty states and recovery

[Phase 26](Language%20review.md) established Locale by default, Bridge for bilingual exercises and coaching, and Dial for equipment conversions. The same language choice carries through the recovery screens here.

The [screen review](Screens.md) identified two places where wording changes what members do. A member needs a way to pick a machine when camera access is off. In Community, a successful check that found no challenges calls for a different action than a request that failed. The [UX review](UX%20review.md#implementation-order-after-selection) also identified slow connections, expired sign-ins and repeated retries as cases to test.

## Three approaches

| Direction | What the member sees | Best use | Trade-off |
| --- | --- | --- | --- |
| **Continuity** | A saved time, usable workout and short update notice. Only missing content waits. | Home, returning members and partially loaded screens | Several choices share the screen. |
| **First Step** | An editorial image, one clear action and a short guide. Secondary choices sit under More options. | First workout, unassigned program and confirmed empty lists | A second tap can stand between experienced members and their preferred action. |
| **Lifeline** | A description of what went wrong, what remains available and specific ways forward. Members can expand an explanation of what happens to their data. | Failed requests, missing permissions and expired sessions | A full recovery screen takes more attention than a short notice. |

**Approved direction** — Keep Continuity as the default while content loads or part of the screen still works. Use First Step for a confirmed empty result. Use Lifeline when a failure blocks the member’s next action. Keep a small retry beside available content when a full interruption would get in the way.

## Eight examples

| Example | What to check |
| --- | --- |
| Plan update failed | Open the 8:20 AM workout. Change 90 lb × 10 to 90 lb × 9. Retry and finish loading. The 95 lb × 10 target requires an explicit choice before replacing either value. A logged set remains intact. |
| Home loading slowly | Choose a recent station while Home waits. Finish loading or simulate a timeout. The member stays on the chosen machine. |
| No program assigned | Start a free workout or prepare a request for Sofía. The saved draft stays unsent. |
| No workout history | Log the first set, return to Progress and inspect the single entry. A trend needs another session. |
| No active challenges | Offer a one-time alert that can be turned off. This does not enroll the member. |
| Challenges unavailable | Keep the number of active challenges unknown. Retry to reveal a group goal. Joining and leaving are separate actions. |
| Camera access off | Type NE-12, row or remo to find the same machine. Recent stations remain available. |
| Sign-in expired | Try the guest account. The set stays hidden. Use the original demo account to restore 95 lb × 9 for review. |

The variations share the current example. Switching between them keeps edits and the selected language. Choosing a new example or restarting clears the practice data. Home loading slowly waits for a simulated outcome. Try again normally succeeds after a short delay. Finish loading and Simulate timeout let the reviewer choose the outcome sooner.

## Verification and limits

The three variations passed scripted checks for the eight examples, including English and Spanish, retry outcomes, delayed responses after a restart, edits during refresh, undo, account mismatch and restoring the preview. A separate walkthrough exercised 2,496 additional actions.

The member, coach, gym, targets and challenge totals are sample data. The exercise editor demonstrates one set. The actual workout and sync designs remain in [Workout flows](Workout%20flows.md) and [Sync and recovery](Sync%20review.md). No real camera, account, notification, coaching message, enrollment or server record is involved. Browser layout, assistive technology and physical devices still need testing.
