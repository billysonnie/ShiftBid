// ShiftBid assignment engine + renderer.
// The engine is dependency-free and also runs under Node for tests.

// Greedy seniority-order assignment: each agent, from most senior to
// least, receives their highest-ranked shift that still has open seats.
// Returns { assignments: [{agentId, shiftId, rank}], unfilled: {shiftId: n} }.
// Throws if any agent cannot be placed (total seats < agents).
function assign(shifts, agents) {
  const open = {};
  shifts.forEach((s) => { open[s.id] = s.seats; });
  const ordered = agents.slice().sort((a, b) => a.seniority - b.seniority);
  const assignments = ordered.map((agent) => {
    for (let i = 0; i < agent.preferences.length; i++) {
      const shiftId = agent.preferences[i];
      if (open[shiftId] > 0) {
        open[shiftId]--;
        return { agentId: agent.id, shiftId, rank: i + 1 };
      }
    }
    throw new Error("no seat available for agent " + agent.id);
  });
  return { assignments, unfilled: open };
}

function analyze(data) {
  const { assignments, unfilled } = assign(data.shifts, data.agents);
  const byId = {};
  data.agents.forEach((a) => { byId[a.id] = a; });

  const rankCounts = {};
  assignments.forEach((a) => {
    rankCounts[a.rank] = (rankCounts[a.rank] || 0) + 1;
  });

  const perShift = data.shifts.map((s) => {
    const holders = assignments
      .filter((a) => a.shiftId === s.id)
      .map((a) => byId[a.agentId]);
    const demand1 = data.agents.filter((a) => a.preferences[0] === s.id).length;
    return { id: s.id, label: s.label, seats: s.seats, filled: holders.length, demand1, holders };
  });

  const rows = assignments
    .slice()
    .sort((a, b) => byId[a.agentId].seniority - byId[b.agentId].seniority)
    .map((a) => ({
      name: byId[a.agentId].name,
      seniority: byId[a.agentId].seniority,
      shiftId: a.shiftId,
      rank: a.rank,
    }));

  const got1st = rankCounts[1] || 0;
  const gotTop2 = got1st + (rankCounts[2] || 0);
  return {
    rows,
    perShift,
    rankCounts,
    unfilled,
    totalAgents: data.agents.length,
    got1st,
    gotTop2,
    totalSeats: data.shifts.reduce((a, s) => a + s.seats, 0),
  };
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { assign, analyze };
}

/* ---------- browser rendering below ---------- */
if (typeof document !== "undefined") {
  const NS = "http://www.w3.org/2000/svg";
  const RANK_COLORS = { 1: "#178a4c", 2: "#7aa43b", 3: "#b07f1f", 4: "#b3261e" };

  function el(tag, attrs, text) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function shiftLabel(data, id) {
    return data.shifts.find((s) => s.id === id).label.split(" (")[0];
  }

  function renderTable(result, data) {
    const tbody = document.querySelector("#assignTable tbody");
    result.rows.forEach((r) => {
      const tr = document.createElement("tr");
      [r.name, r.seniority, shiftLabel(data, r.shiftId), "choice #" + r.rank].forEach((v, i) => {
        const td = document.createElement("td");
        td.textContent = v;
        if (i === 3) td.className = "rank r" + r.rank;
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
  }

  function renderDemand(result) {
    const svg = document.getElementById("demandChart");
    const W = 720, H = 210, P = 44;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    const max = Math.max(...result.perShift.map((s) => Math.max(s.demand1, s.seats))) + 1;
    const y = (v) => H - P - (v / max) * (H - 2 * P);
    const bandW = (W - 2 * P) / result.perShift.length;
    result.perShift.forEach((s, i) => {
      const gx = P + i * bandW;
      const bw = bandW * 0.3;
      // first-choice demand
      svg.appendChild(el("rect", { x: gx + bandW * 0.15, y: y(s.demand1), width: bw, height: H - P - y(s.demand1), class: "demand" }));
      svg.appendChild(el("text", { x: gx + bandW * 0.15 + bw / 2 - 4, y: y(s.demand1) - 6, class: "barlabel" }, s.demand1));
      // seats
      svg.appendChild(el("rect", { x: gx + bandW * 0.15 + bw + 6, y: y(s.seats), width: bw, height: H - P - y(s.seats), class: "seats" }));
      svg.appendChild(el("text", { x: gx + bandW * 0.15 + 2 * bw + 2, y: y(s.seats) - 6, class: "barlabel" }, s.seats));
      svg.appendChild(el("text", { x: gx + bandW * 0.15, y: H - P + 16, class: "tick" }, s.label.split(" (")[0]));
    });
  }

  function renderSatisfaction(result) {
    const svg = document.getElementById("satChart");
    const W = 720, H = 190, P = 44;
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    const ranks = [1, 2, 3, 4];
    const max = Math.max(...ranks.map((r) => result.rankCounts[r] || 0)) + 1;
    const y = (v) => H - P - (v / max) * (H - 2 * P);
    const bandW = (W - 2 * P) / ranks.length;
    ranks.forEach((r, i) => {
      const n = result.rankCounts[r] || 0;
      const x = P + i * bandW + bandW * 0.25;
      svg.appendChild(el("rect", { x, y: y(n), width: bandW * 0.5, height: H - P - y(n), fill: RANK_COLORS[r], class: "satbar" }));
      svg.appendChild(el("text", { x: x + bandW * 0.22, y: y(n) - 6, class: "barlabel" }, n));
      svg.appendChild(el("text", { x: x + bandW * 0.08, y: H - P + 16, class: "tick" }, "choice #" + r));
    });
  }

  function render() {
    const data = SHIFTBID_DATA;
    const result = analyze(data);
    document.getElementById("got1st").textContent = result.got1st + " of " + result.totalAgents;
    document.getElementById("gotTop2").textContent = result.gotTop2 + " of " + result.totalAgents;
    const unfilledTotal = Object.values(result.unfilled).reduce((a, b) => a + b, 0);
    document.getElementById("unfilled").textContent = unfilledTotal === 0 ? "none" : unfilledTotal + " seats";
    renderTable(result, data);
    renderDemand(result);
    renderSatisfaction(result);
  }

  render();
}
