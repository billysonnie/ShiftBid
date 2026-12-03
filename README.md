# ShiftBid

Preference-based shift assignment for workforce management (WFM). It runs a classic bid cycle: agents rank the available shift patterns, and the engine walks the seniority list, giving each agent their highest-ranked pattern that still has an open seat. The output makes the tradeoffs visible: who got what, how many got their first choice, and where first-choice demand outruns the seats.

**Live demo:** https://billysonnie.github.io/ShiftBid/

## What it does

- **Outcome scorecards**: how many agents got their first choice, how many got a top-2 choice, and whether any seats went unfilled
- **Assignment table**: every agent in seniority order with their assigned pattern and the preference rank they received, color-coded
- **Demand vs seats chart**: first-choice demand against seats per pattern, showing exactly where junior bidders get pushed down their list
- **Satisfaction chart**: the distribution of preference ranks across the team

## Data

**All agents, preferences, and seat counts in this demo are fictional.** They live in `data.js`: 12 agents with role-label names (not real people), 4 shift patterns, and 12 seats sized so demand is lopsided toward Mid and Early, which is what makes a bid cycle interesting. To run a real bid, replace `SHIFTBID_DATA` in `data.js` with the same shape.

## Run it

Static site, no build step, no dependencies. Open `index.html` in a browser or serve the folder with any static server.

## Tests

The assignment engine and demo data are covered by a Node test suite, including a proof that no agent ever skips an open seat they ranked higher:

```
node test.js
```

## Model limitations

- Seniority-order greedy assignment is the common union-style rule, but it is not the only one: some operations weight preference satisfaction across the team (an optimization problem), use rotating priority, or allow trades after the bid.
- The engine throws when seats run out; a production tool would need waitlists, reserve rules, or forced-assignment policy for that case.
- Shift patterns here are day-level templates with no weekend rotation, skill-based eligibility, or labor-rule constraints (rest gaps, max consecutive days), all of which a real bid must enforce.
- Fairness is measured by preference rank only; it says nothing about whether the seat counts themselves were fair.
