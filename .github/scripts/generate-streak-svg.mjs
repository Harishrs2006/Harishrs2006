// Computes contribution streak stats directly from GitHub's GraphQL API and
// renders a static SVG. Self-hosted so it can't go stale the way a shared
// third-party rendering service can.

const token = process.env.GITHUB_TOKEN;
const login = process.env.GH_LOGIN || "Harishrs2006";

const query = `
  query ($login: String!) {
    user(login: $login) {
      createdAt
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
            }
          }
        }
      }
    }
  }
`;

const res = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: {
    Authorization: `bearer ${token}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ query, variables: { login } }),
});

if (!res.ok) {
  throw new Error(`GraphQL request failed: ${res.status} ${await res.text()}`);
}

const json = await res.json();
if (json.errors) {
  throw new Error(`GraphQL errors: ${JSON.stringify(json.errors)}`);
}

const user = json.data.user;
const calendar = user.contributionsCollection.contributionCalendar;
const total = calendar.totalContributions;
const joined = new Date(user.createdAt);

const days = calendar.weeks
  .flatMap((w) => w.contributionDays)
  .map((d) => ({ date: d.date, count: d.contributionCount }))
  .sort((a, b) => (a.date < b.date ? -1 : 1));

// Longest streak: longest run of consecutive days with count > 0.
let longest = 0;
let run = 0;
for (const d of days) {
  if (d.count > 0) {
    run += 1;
    longest = Math.max(longest, run);
  } else {
    run = 0;
  }
}

// Current streak: walk backward from today. If today has no contributions
// yet (the day isn't over), start from yesterday instead.
const todayStr = new Date().toISOString().slice(0, 10);
let i = days.length - 1;
if (days[i]?.date === todayStr && days[i].count === 0) i -= 1;

let current = 0;
let startDate = null;
for (; i >= 0; i--) {
  if (days[i].count > 0) {
    current += 1;
    startDate = days[i].date;
  } else {
    break;
  }
}
const endDate = current > 0 ? days[days.length - 1].date : null;

const fmt = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" })
    : "-";

const joinedStr = joined.toLocaleDateString("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

const rangeLabel =
  current > 0 ? `${fmt(startDate)} - ${fmt(endDate)}` : "No current streak";

const svg = `<svg width="495" height="195" viewBox="0 0 495 195" xmlns="http://www.w3.org/2000/svg">
  <style>
    .bg { fill: #0d1117; }
    .num { font: 700 28px 'Segoe UI', sans-serif; fill: #F5A623; text-anchor: middle; }
    .label { font: 600 13px 'Segoe UI', sans-serif; fill: #c9d1d9; text-anchor: middle; }
    .range { font: 400 12px 'Segoe UI', sans-serif; fill: #8b949e; text-anchor: middle; }
    .ring { fill: none; stroke: #F5A623; stroke-width: 4; }
    .divider { stroke: #30363d; stroke-width: 1; }
  </style>
  <rect class="bg" width="495" height="195" rx="12" />

  <text class="num" x="90" y="80">${total}</text>
  <text class="label" x="90" y="110">Total Contributions</text>
  <text class="range" x="90" y="132">${joinedStr} - Present</text>

  <line class="divider" x1="178" y1="30" x2="178" y2="165" />
  <line class="divider" x1="318" y1="30" x2="318" y2="165" />

  <circle class="ring" cx="247" cy="70" r="38" />
  <text class="num" x="247" y="80">${current}</text>
  <text class="label" x="247" y="128">Current Streak</text>
  <text class="range" x="247" y="148">${rangeLabel}</text>

  <text class="num" x="405" y="80">${longest}</text>
  <text class="label" x="405" y="110">Longest Streak</text>
</svg>`;

const fs = await import("node:fs");
fs.mkdirSync("dist", { recursive: true });
fs.writeFileSync("dist/streak-stats.svg", svg);
console.log(`total=${total} current=${current} longest=${longest} range=${rangeLabel}`);
