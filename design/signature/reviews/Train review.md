# Phase 20 · Train and the member’s program

Flow, Queue and Restore are approved for workout logging, sync and interruptions. Train connects those experiences to the full assigned program. Home already opens Today and Agenda handles the current week. Library, Canvas and Coauthor serve the person who creates a program.

## Three starting points

| Design | Member question | Try it | Trade-off |
| --- | --- | --- | --- |
| **Roadmap** | Where am I in the program? | Select week six, preview a session, then return to today. | Makes the whole program easy to explore. Starting a session from here includes a preview. |
| **Lineup** | What can I do at the gym right now? | Mark the lat pulldown busy. Start with the seated row, then see where the pulldown went. | The next station stays prominent. A longer view of the program takes another tap. |
| **Progression** | What changed in my targets? | Compare the week two and three targets. Keep 90 lb and check the draft in Session. | Makes the coach’s change visible. People who already know their numbers can go straight to Session. |

**Approved direction** — Open Train in Roadmap. Use Lineup for workout preparation when a member opens a day from Roadmap or Agenda. Show Progression for targets and coach feedback through Compare targets and when a coach changes a target. Keep the three in-app labels short with Program, Session and Targets.

## How the views fit together

- **Program** shows an eight-week example with 32 scheduled sessions. The member can inspect completed sessions, future sessions and rest days. Browsing never starts a workout. Today on Home still offers a direct start.
- **Session** shows the order, station labels, rest, rep counts and per-set targets. Move first and Machine busy affect this visit only. The order for future weeks stays intact. Busy is a member choice in this proposal.
- **Targets** compares the first-set prescription across weeks. A check indicates that the first set was logged. Selecting a week shows the actual result separately when available. A member’s preferred starting value changes the draft. The trainer’s original target stays visible.
- **Coach** offers a short question about a target, weight or equipment. The message preview identifies Sofía and keeps the current exercise in context. Sending in the demo leaves the schedule unchanged.
- **Start and resume** open the linked station or offer lookup and manual entry. An interrupted workout keeps its draft and set count. The abbreviated logger returns to the session after each set so the proposed order and counts can be checked.

## Seven examples

1. **Week 3 · New target** starts with nine completed sessions. The first lat pulldown target changes from 90 to 95 lb for ten reps. Sets two and three stay at 90. Logging the twelve planned sets yields 7,310 lb and ten completed sessions.
2. **First machine busy** offers Move to end or It’s free. Moving the pulldown puts the seated row first and preserves all four exercises.
3. **Station not linked** lets the member compare NE-12 and NE-04. Only the matching station can be confirmed for the pulldown. Manual entry provides a fallback.
4. **Workout interrupted** opens four saved sets and an 85 lb draft for set two of the seated row. Resume alone records nothing.
5. **Rest day** shows Wednesday and a preview of Thursday. There is no start action on a future day.
6. **First week** presents the first pulldown target without inventing a prior set.
7. **Program complete** shows 32 completed sessions and a comparison of the first and final weeks.

Switching variations preserves each independent practice session. Choosing an example or selecting Restart example resets all three.

## Verification and limits

Automated checks covered all 56 calendar days, 11 exercises across eight weeks, drafts, busy stations, manual entry, coach questions, resume, completed totals and saved preview state. A separate randomized walkthrough exercised 5,292 actions. Browser appearance and physical devices remain unverified.

The dates, exercise targets, history and messages are fictional. The eight-week progression is a proposal. The earlier builder preview repeats a week. Before implementation, confirm how coaches publish different targets by week, what happens to an open draft after a coach edit and how manual entries link to a station later. This preview cannot send a message, write a workout or change an assignment.

[Screen inventory](Screens.md#start-log-and-finish) · [Home](Home%20review.md) · [Program builder](Program%20review.md) · [Workout](Workout%20flows.md) · [Scan](Scan%20review.md) · [Sync and recovery](Sync%20review.md)
