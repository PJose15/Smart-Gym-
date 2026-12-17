# Phase 21 · Finding and switching machines

Roadmap, Lineup and Progression are approved for Train. This round connects Lineup and Scan to the member’s machine directory. Express still opens a recognized label directly, with Guided available when someone needs setup help.

## Three starting points

| Design | Member question | Try it | Trade-off |
| --- | --- | --- | --- |
| **Finder** | Which station do I need? | Search for NE-12, back or pulldown. Save a station, then check Saved, Setup and History. | Fast with a printed code or familiar name. Someone new to the gym may need directions. |
| **Compass** | Where is that machine? | Pick 04, then 05. Switch the starting landmark from Entrance to Water and compare routes. | A diagram gives context to similar stations. Each gym needs an accurate layout and a way to keep it current. |
| **Switch** | What can I do while I wait? | Compare the second lat pulldown with doing the seated row first. Locate the alternative, review the labels and try a set. | Keeps the session moving. The difference between changing stations and changing exercise order needs to stay explicit. |

**Approved direction** — Use Finder as the machine directory from Scan and Lineup. Offer Compass for gym navigation through Show on map at gyms with verified layouts. Open Switch for machine alternatives from Machine busy or a station closure. Keep a recognized scan on the direct Express path.

## Decisions to carry forward

- **Find** accepts station code, machine name or muscle. The member can narrow the list to planned, recent or saved stations. New visitors start with empty history and favorites.
- **Map** uses the member’s chosen starting landmark. Eight example stations sit in four zones. Picking a station changes the route, code and destination. The directory remains usable without a floor plan.
- **Check the label** shows the gym, station code and exercise. A member can back out after inspecting the destination. Only Log set creates a record.
- **Same exercise** links NE-04 and NE-05 to one three-set lat pulldown goal. History and drafts belong to each station. NE-05 has different equipment and starts with an empty weight. A member confirms the load before logging.
- **Different exercise** lets someone do another planned movement first. Logging the new set moves the deferred exercise later for today. Undo restores the previous order and count. A free exercise outside the plan contributes to total volume separately.
- **Busy** is a private marker members can clear. A closure comes from staff in the proposed experience. Members cannot clear it or log against a closed station. Neither QR verification nor a missing busy marker establishes live availability.

## Seven examples

1. **Pull day** has a 95 lb first target on NE-04 and 90 lb on the previous visit. Logging all twelve planned sets on the original stations totals 7,310 lb.
2. **Lat pulldown busy** offers NE-05 or a different planned exercise. Try a switch, then undo the set and check the order.
3. **Camera unavailable** accepts a printed code. Try NE-12 and a code with no match, then return to all stations.
4. **Workout in progress** has four saved sets. The NE-12 draft is 85 lb for nine reps. Log a face pull and return to check the draft.
5. **Station out of service** blocks NE-04 and keeps the other pulldown selectable.
6. **Both pulldowns unavailable** leaves the remaining planned exercises available. The member can clear their own busy marker.
7. **First visit** has no fabricated station history or favorites. Save a machine and log an extra exercise to populate the two lists independently.

Each design keeps independent progress. Changing the example or choosing Restart example restarts all three.

## Verification and limits

Automated interaction checks covered all seven examples, eight station selections, search, saved stations, starting landmarks, switching, closing and reopening a draft, set totals, undo and restored progress. A separate randomized walkthrough exercised 6,615 actions.

The floor plan, equipment, history, station conditions and workout records are simulated. This design uses no real location, camera, live occupancy or member data. Browser appearance and physical phones remain unverified. Before rollout, validate the layout and routes on site, confirm who maintains closures and verify that station-specific load increments and exercise links are accurate.

[Machine inventory](Screens.md#start-log-and-finish) · [Member navigation](Navigation%20map.md#machines--scan) · [Scan](Scan%20review.md) · [Staff](Staff%20review.md) · [Train](Train%20review.md) · [Workout recovery](Sync%20review.md)
