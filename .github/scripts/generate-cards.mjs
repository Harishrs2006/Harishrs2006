// Renders every dynamic image on the profile from GitHub's GraphQL API, so
// nothing depends on a shared third-party service that can go down.
import fs from "node:fs";

const token = process.env.GITHUB_TOKEN;
const login = process.env.GH_LOGIN || "Harishrs2006";

async function gql(query, variables) {
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error(`GraphQL request failed: ${res.status} ${await res.text()}`);
  const json = await res.json();
  if (json.errors) throw new Error(`GraphQL errors: ${JSON.stringify(json.errors)}`);
  return json.data;
}

const data = await gql(
  `query ($login: String!, $merged: String!, $all: String!) {
    user(login: $login) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks { contributionDays { date contributionCount } }
        }
      }
      repositories(first: 100, ownerAffiliations: OWNER, isFork: false, privacy: PUBLIC) {
        nodes { languages(first: 10) { edges { size node { name color } } } }
      }
    }
    merged: search(query: $merged, type: ISSUE) { issueCount }
    all: search(query: $all, type: ISSUE) { issueCount }
  }`,
  {
    login,
    merged: `is:pr is:public is:merged author:${login} -user:${login} -repo:NETIZEN-11/ARTEF`,
    all: `is:pr is:public author:${login} -user:${login} -repo:NETIZEN-11/ARTEF`,
  },
);

const calendar = data.user.contributionsCollection.contributionCalendar;
const days = calendar.weeks.flatMap((w) => w.contributionDays);

let longest = 0;
let run = 0;
for (const d of days) {
  run = d.contributionCount > 0 ? run + 1 : 0;
  longest = Math.max(longest, run);
}

// A day with nothing yet does not break the streak until it is over.
let i = days.length - 1;
if (days[i].contributionCount === 0) i -= 1;
let current = 0;
for (; i >= 0 && days[i].contributionCount > 0; i--) current += 1;

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const FONT = "'Segoe UI',-apple-system,Helvetica,Arial,sans-serif";
const AMBER = "#F5A623";

const card = (w, h, body, label) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}" font-family="${FONT}">
<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="14" fill="#0d1117" stroke="#30363d"/>
${body}
</svg>`;

const text = (x, y, size, fill, value, extra = "") =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${extra}>${esc(value)}</text>`;

// Headline numbers
const tiles = [
  [calendar.totalContributions, "Contributions", "last 12 months"],
  [data.merged.issueCount, "Merged PRs", "in other people's projects"],
  [data.all.issueCount, "Pull requests", "sent to open source"],
  [longest, "Longest streak", current > 1 ? `current: ${current} days` : "days in a row"],
];
const stats = card(
  860,
  140,
  tiles
    .map(([n, label, sub], k) => {
      const x = 107.5 + k * 215;
      const mid = 'text-anchor="middle"';
      return (
        (k ? `<line x1="${k * 215}" y1="28" x2="${k * 215}" y2="112" stroke="#30363d"/>` : "") +
        text(x, 62, 38, AMBER, n, `${mid} font-weight="800"`) +
        text(x, 91, 15, "#e6edf3", label, `${mid} font-weight="600"`) +
        text(x, 112, 12, "#8b949e", sub, mid)
      );
    })
    .join("\n"),
  tiles.map(([n, l]) => `${l}: ${n}`).join(", "),
);

// Weekly activity for the last year
const weeks = calendar.weeks.map((w) => ({
  start: w.contributionDays[0].date,
  total: w.contributionDays.reduce((s, d) => s + d.contributionCount, 0),
}));
const max = Math.max(1, ...weeks.map((w) => w.total));
const step = 804 / weeks.length;
const bars = weeks
  .map((w, k) => {
    const h = w.total ? Math.max(4, (w.total / max) * 110) : 2;
    return `<rect x="${(28 + k * step).toFixed(1)}" y="${(172 - h).toFixed(1)}" width="${(step - 4).toFixed(1)}" height="${h.toFixed(1)}" rx="2" fill="${w.total ? AMBER : "#21262d"}"/>`;
  })
  .join("");
let lastMonth = "";
let lastX = -100;
const months = weeks
  .map((w, k) => {
    const m = new Date(w.start).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
    const x = 28 + k * step;
    if (m === lastMonth) return "";
    lastMonth = m;
    if (x - lastX < 40) return "";
    lastX = x;
    return text(x.toFixed(1), 193, 11, "#8b949e", m);
  })
  .join("");
const activity = card(
  860,
  210,
  text(28, 34, 15, "#e6edf3", "Weekly activity", 'font-weight="600"') +
    text(832, 34, 12, "#8b949e", `best week: ${max}`, 'text-anchor="end"') +
    bars +
    months,
  "Weekly contributions over the last year",
);

// Languages across own public repositories
const sizes = new Map();
for (const repo of data.user.repositories.nodes)
  for (const { size, node } of repo.languages.edges) {
    if (["HTML", "CSS", "PowerShell"].includes(node.name)) continue;
    const prev = sizes.get(node.name) || { size: 0, color: node.color || "#8b949e" };
    sizes.set(node.name, { ...prev, size: prev.size + size });
  }
const top = [...sizes].sort((a, b) => b[1].size - a[1].size).slice(0, 6);
const sum = top.reduce((s, [, v]) => s + v.size, 0) || 1;
let offset = 28;
const segments = top
  .map(([, v]) => {
    const w = (v.size / sum) * 804;
    const rect = `<rect x="${offset.toFixed(1)}" y="52" width="${w.toFixed(1)}" height="10" fill="${v.color}"/>`;
    offset += w;
    return rect;
  })
  .join("");
const legend = top
  .map(([name, v], k) => {
    const x = 28 + k * 138;
    return (
      `<circle cx="${x + 5}" cy="87" r="5" fill="${v.color}"/>` +
      text(x + 17, 91, 12, "#c9d1d9", `${name} ${((v.size / sum) * 100).toFixed(0)}%`)
    );
  })
  .join("");
const languages = card(
  860,
  112,
  text(28, 34, 15, "#e6edf3", "Programming languages in my public repositories", 'font-weight="600"') +
    segments +
    legend,
  "Most used languages",
);

fs.mkdirSync("dist", { recursive: true });
fs.writeFileSync("dist/stats.svg", stats);
fs.writeFileSync("dist/activity.svg", activity);
fs.writeFileSync("dist/languages.svg", languages);
console.log({ total: calendar.totalContributions, current, longest, merged: data.merged.issueCount, prs: data.all.issueCount });
