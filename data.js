// ShiftBid demo data.
// ALL agents, preferences, and requirements below are FICTIONAL,
// generated for demonstration only. They do not represent any real
// person, team, or employer.
// Model: a bid cycle. Each fictional agent ranks the available shift
// patterns. Seats per pattern come from the coverage requirement.
// Assignment runs in seniority order.

const SHIFTS = [
  { id: "early", label: "Early (06:00-14:30)", seats: 3 },
  { id: "mid", label: "Mid (09:00-17:30)", seats: 4 },
  { id: "late", label: "Late (12:30-21:00)", seats: 3 },
  { id: "split", label: "Split (07:00-11:00 / 16:00-20:00)", seats: 2 },
];

// Preference lists: most agents want Mid or Early; Split is the
// classic unloved pattern, which is what makes the demo interesting.
const AGENTS = [
  { id: "a1", name: "Agent Amari", seniority: 1, preferences: ["mid", "early", "late", "split"] },
  { id: "a2", name: "Agent Batista", seniority: 2, preferences: ["early", "mid", "late", "split"] },
  { id: "a3", name: "Agent Cohen", seniority: 3, preferences: ["mid", "late", "early", "split"] },
  { id: "a4", name: "Agent Delgado", seniority: 4, preferences: ["early", "mid", "split", "late"] },
  { id: "a5", name: "Agent Ellis", seniority: 5, preferences: ["late", "mid", "early", "split"] },
  { id: "a6", name: "Agent Farrell", seniority: 6, preferences: ["mid", "early", "late", "split"] },
  { id: "a7", name: "Agent Gupta", seniority: 7, preferences: ["early", "split", "mid", "late"] },
  { id: "a8", name: "Agent Haines", seniority: 8, preferences: ["mid", "late", "early", "split"] },
  { id: "a9", name: "Agent Ivers", seniority: 9, preferences: ["split", "late", "mid", "early"] },
  { id: "a10", name: "Agent Jacobs", seniority: 10, preferences: ["late", "mid", "split", "early"] },
  { id: "a11", name: "Agent Kim", seniority: 11, preferences: ["early", "mid", "late", "split"] },
  { id: "a12", name: "Agent Loftus", seniority: 12, preferences: ["mid", "early", "late", "split"] },
];

const SHIFTBID_DATA = {
  generatedFor: "ShiftBid demo - fictional agents, preferences and seats, not from any real operation",
  shifts: SHIFTS,
  agents: AGENTS,
};

if (typeof module !== "undefined" && module.exports) {
  module.exports = SHIFTBID_DATA;
}
