const assert = require("assert");
const data = require("./data.js");
const { assign, analyze } = require("./app.js");

// engine correctness on a tiny controlled case
const shifts = [{ id: "x", seats: 1 }, { id: "y", seats: 1 }];
const agents = [
  { id: "senior", seniority: 1, preferences: ["x", "y"] },
  { id: "junior", seniority: 2, preferences: ["x", "y"] },
];
const r = assign(shifts, agents);
assert.deepStrictEqual(r.assignments.find((a) => a.agentId === "senior"), { agentId: "senior", shiftId: "x", rank: 1 });
assert.deepStrictEqual(r.assignments.find((a) => a.agentId === "junior"), { agentId: "junior", shiftId: "y", rank: 2 });

// capacity overflow throws rather than mis-assigning
assert.throws(() => assign([{ id: "x", seats: 1 }], agents), /no seat/);

// seats are never exceeded on the demo data
const demo = analyze(data);
demo.perShift.forEach((s) => assert(s.filled <= s.seats, s.id + " within seats"));
assert.strictEqual(demo.rows.length, data.agents.length, "everyone assigned");
assert.strictEqual(demo.totalSeats, data.agents.length, "demo seats equal headcount");
assert.strictEqual(Object.values(demo.unfilled).reduce((a, b) => a + b, 0), 0, "all seats filled");

// every assignment respects the agent's own preference order given what was left
const { assignments } = assign(data.shifts, data.agents);
const openAfter = {};
data.shifts.forEach((s) => { openAfter[s.id] = s.seats; });
assignments
  .slice()
  .sort((a, b) => data.agents.find((x) => x.id === a.agentId).seniority - data.agents.find((x) => x.id === b.agentId).seniority)
  .forEach((a) => {
    const prefs = data.agents.find((x) => x.id === a.agentId).preferences;
    for (let i = 0; i < prefs.indexOf(a.shiftId); i++) {
      assert.strictEqual(openAfter[prefs[i]], 0, a.agentId + " skipped an open preferred seat");
    }
    openAfter[a.shiftId]--;
  });

// demo narrative: seniority visibly matters; the most junior agent lands their
// last choice (the realistic tension of a bid cycle, and worth surfacing)
assert(demo.got1st >= 8, "most agents get a first choice");
assert.strictEqual(demo.rankCounts[4], 1, "exactly one 4th-choice assignment");
assert.strictEqual(demo.rankCounts[3], 1, "exactly one 3rd-choice assignment");

console.log("ALL TESTS PASS");
console.log("choice distribution:", JSON.stringify(demo.rankCounts));
console.log("per shift:", demo.perShift.map((s) => s.id + "=" + s.filled + "/" + s.seats + " (1st-choice demand " + s.demand1 + ")").join("  "));
