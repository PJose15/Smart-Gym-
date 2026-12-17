# Phase 15 · Sign-in and first visits

Phase 14 established Inbox for Gym Copilot, Context for follow-ups and Voice for personalization. Phase 15 covers the point before someone reaches any of the approved workspaces. The main decision is what to show first when the person opens the app, follows a link or needs a different role.

## Three ways in

| Design | First screen | Try it | Trade-off |
| --- | --- | --- | --- |
| **Welcome** | A training photograph and separate choices for joining a gym or signing in. | Choose Join a gym, use a gym code and select SUR-18. Check the location before confirming membership. | Gives new members a clear start. Returning members choose a phone before requesting a code. |
| **Relay** | The destination and a shortcut to verify the usual phone. | Choose Coach notification. Try the alternate demo phone, switch back to the usual one and continue to the note. | Saves a step for returning members. A visible Change action matters on shared devices. |
| **Gateway** | A role selector with a preview of the selected workspace. | Choose Gym staff, sign in, select Studio Sur and open Dispatch. Compare the owner and platform recovery paths. | Makes the role and location easy to confirm. Most members have no reason to choose among five roles. |

**Approved direction** — Welcome introduces the app on a first visit. Relay returns members to their unfinished workout, machine link or notification. Gateway handles staff and administrator access. A role choice identifies the requested workspace. The signed-in account determines which roles and locations are available.

## What carries over

- **Member access** keeps joining a gym separate from using an existing account. A QR invitation and a printed gym code both lead to a gym and location check. Confirming the phone is separate from confirming membership. Sharing starts off.
- **Existing destinations** remain visible by name during verification. Keep workout details and the content of a coach note private until the right account returns. A machine link opens Express without recording a set. The demo offers an optional Personal goal after the first saved set.
- **Trainer and gym access** lead to Briefing, Dispatch or Overview. Show the role and gym before entry. The location choice appears for sample accounts with more than one gym.
- **Platform access** identifies Command before sign-in, has its own recovery path and omits gym selection. Keep platform access out of the ordinary member flow.
- **Demo access** allows a small sample workout preview. A visitor can leave the preview or start joining a gym.

## Checks worth trying

1. **Open the app** compares a general member entrance, a shortcut back to a session and a role selector. Each design keeps its own progress.
2. **First visit · Gym invitation** opens with Studio Norte. Try changing gyms before confirming membership. Verify the gym shown on the first sample station.
3. **Machine link · NE-04** returns to the Studio Norte lat pulldown. The set stays unsaved until Log demo set. At 95 lb × 10 reps, the sample set volume is 950 lb.
4. **Coach notification** returns to the original coach note after verification. The alternate demo phone cannot open it.
5. **Expired text code · NE-04** requires a replacement demo code. Verify that the replacement preserves the station.
6. **Wrong staff account** prevents a member account from opening Dispatch. Switch to the sample staff account and confirm its gym and role.

Changing the example or selecting Restart example restarts all three designs. Signing out restarts the current design.

## Verification

Automated checks exercised all three designs and six starting examples, including invitation changes, code replacement, account mismatch, role and location selection, draft controls, saved progress and sign-out. Browser rendering and physical devices remain unverified.

The accounts, codes, invitations and recovery actions are simulated. The exercise uses preset sample data and accepts no real credentials. It sends no texts, changes no memberships and records no real workouts. Before implementation, confirm role permissions, original destination handling and gym-specific station access with the live services.

[Access screen inventory](Screens.md#join-and-get-started) · [First visit](Navigation%20map.md#first-visit) · [Staff sign-in](Navigation%20map.md#staff-sign-in) · [Scan and first set](Scan%20review.md) · [Gym Copilot](Copilot%20review.md)
