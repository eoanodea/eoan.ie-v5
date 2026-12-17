/**
 * Pure logic for the weekly traffic report (scripts/weekly-report.ts): sorting user agents into
 * kinds of agent, totting up a week of rows from Cloudflare's GraphQL Analytics API, and writing
 * the Slack message. No network here, so it can be tested.
 */

export type AgentKind = "ai-assistant" | "ai-search" | "ai-training" | "search" | "other-bot";

export interface Agent {
  name: string;
  kind: AgentKind;
}

/** A row from zone httpRequestsAdaptiveGroups, grouped by user agent, path and status. */
export interface RequestRow {
  userAgent: string;
  path: string;
  status: number;
  count: number;
}

/** A row from account rumPageloadEventsAdaptiveGroups (Web Analytics, the JS beacon). */
export interface PageviewRow {
  path: string;
  referer: string;
  country: string;
  views: number;
  visits: number;
}

export interface Week {
  start: Date;
  end: Date;
  pageviews: PageviewRow[];
  requests: RequestRow[];
}

/**
 * Checked in order, first match wins, case-insensitive substring of the User-Agent header.
 * "ai-assistant" means a person asked an assistant and it fetched the page for them right then.
 * Agents that drive a normal browser (ChatGPT agent mode, Atlas, Comet) send a Chrome user agent
 * and can't be told apart here.
 */
export const AGENTS: readonly (Agent & { match: string })[] = [
  { match: "ChatGPT-User", name: "ChatGPT (user fetch)", kind: "ai-assistant" },
  { match: "Claude-User", name: "Claude (user fetch)", kind: "ai-assistant" },
  { match: "Perplexity-User", name: "Perplexity (user fetch)", kind: "ai-assistant" },
  { match: "MistralAI-User", name: "Mistral (user fetch)", kind: "ai-assistant" },
  { match: "DuckAssistBot", name: "DuckDuckGo Assist", kind: "ai-assistant" },
  { match: "meta-externalfetcher", name: "Meta AI (user fetch)", kind: "ai-assistant" },
  { match: "OAI-SearchBot", name: "OpenAI SearchBot", kind: "ai-search" },
  { match: "Claude-SearchBot", name: "Claude SearchBot", kind: "ai-search" },
  { match: "PerplexityBot", name: "PerplexityBot", kind: "ai-search" },
  { match: "YouBot", name: "You.com", kind: "ai-search" },
  { match: "GPTBot", name: "GPTBot (OpenAI)", kind: "ai-training" },
  { match: "ClaudeBot", name: "ClaudeBot (Anthropic)", kind: "ai-training" },
  { match: "anthropic-ai", name: "ClaudeBot (Anthropic)", kind: "ai-training" },
  { match: "CCBot", name: "Common Crawl", kind: "ai-training" },
  { match: "Google-CloudVertexBot", name: "Google Vertex AI", kind: "ai-training" },
  { match: "meta-externalagent", name: "Meta AI crawler", kind: "ai-training" },
  { match: "Bytespider", name: "Bytespider (ByteDance)", kind: "ai-training" },
  { match: "Amazonbot", name: "Amazonbot", kind: "ai-training" },
  { match: "cohere", name: "Cohere", kind: "ai-training" },
  { match: "AI2Bot", name: "AI2Bot", kind: "ai-training" },
  { match: "Diffbot", name: "Diffbot", kind: "ai-training" },
  { match: "Timpibot", name: "Timpibot", kind: "ai-training" },
  { match: "Googlebot", name: "Googlebot", kind: "search" },
  { match: "bingbot", name: "Bingbot", kind: "search" },
  { match: "Applebot", name: "Applebot", kind: "search" },
  { match: "DuckDuckBot", name: "DuckDuckBot", kind: "search" },
  { match: "YandexBot", name: "YandexBot", kind: "search" },
  { match: "Baiduspider", name: "Baidu", kind: "search" },
  { match: "PetalBot", name: "PetalBot", kind: "search" },
];

const GENERIC_BOT = /bot|crawl|spider|slurp|fetch|scan|python-|curl\/|wget|go-http|headless/i;

/**
 * Substrings sent to Cloudflare as an OR of userAgent_like filters, so browser traffic isn't
 * fetched. LIKE may be case-sensitive there, so each token goes in as written and lowercased.
 */
export const AGENT_FILTER: readonly string[] = [
  ...new Set(
    [...AGENTS.map((a) => a.match), "Bot", "Crawl", "Spider", "Fetch", "Headless"]
      .flatMap((t) => [t, t.toLowerCase()])
      .concat(["python-", "curl/", "Wget", "Go-http-client"]),
  ),
];

export function classifyAgent(userAgent: string): Agent | null {
  const ua = userAgent.toLowerCase();
  const known = AGENTS.find((a) => ua.includes(a.match.toLowerCase()));
  if (known) return { name: known.name, kind: known.kind };
  if (GENERIC_BOT.test(userAgent)) return { name: "Other bots and scripts", kind: "other-bot" };
  return null;
}

/** Hostnames of AI assistants that send people to the site when they click a link. */
export const AI_REFERRERS: readonly string[] = [
  "chatgpt.com",
  "chat.openai.com",
  "claude.ai",
  "perplexity.ai",
  "gemini.google.com",
  "copilot.microsoft.com",
  "chat.mistral.ai",
  "you.com",
  "phind.com",
];

export function isAiReferrer(host: string): boolean {
  const h = host.toLowerCase().replace(/^www\./, "");
  return AI_REFERRERS.some((r) => h === r || h.endsWith(`.${r}`));
}

/** The last full Monday-to-Monday week (UTC) before `now`, and the one before it. */
export function lastTwoWeeks(now: Date): { current: [Date, Date]; previous: [Date, Date] } {
  const day = (now.getUTCDay() + 6) % 7; // Monday = 0
  const thisMonday = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - day);
  const week = 7 * 86_400_000;
  return {
    current: [new Date(thisMonday - week), new Date(thisMonday)],
    previous: [new Date(thisMonday - 2 * week), new Date(thisMonday - week)],
  };
}

function add<K>(map: Map<K, number>, key: K, n: number): void {
  map.set(key, (map.get(key) ?? 0) + n);
}

function top<K>(map: Map<K, number>, n: number): [K, number][] {
  return [...map].sort((a, b) => b[1] - a[1]).slice(0, n);
}

export interface HumanSummary {
  visits: number;
  views: number;
  pages: [string, number][];
  referrers: [string, number][];
  aiReferrals: [string, number][];
  countries: [string, number][];
}

export function summariseHumans(rows: PageviewRow[], n = 5): HumanSummary {
  const pages = new Map<string, number>();
  const referrers = new Map<string, number>();
  const ai = new Map<string, number>();
  const countries = new Map<string, number>();
  let visits = 0;
  let views = 0;
  for (const r of rows) {
    visits += r.visits;
    views += r.views;
    add(pages, r.path, r.views);
    add(countries, r.country || "Unknown", r.visits);
    const host = r.referer.toLowerCase().replace(/^www\./, "");
    if (host && !host.endsWith("eoan.ie")) {
      add(referrers, host, r.visits);
      if (isAiReferrer(host)) add(ai, host, r.visits);
    }
  }
  return {
    visits,
    views,
    pages: top(pages, n),
    referrers: top(referrers, n),
    aiReferrals: top(ai, n),
    countries: top(countries, n),
  };
}

export interface AgentStat {
  name: string;
  kind: AgentKind;
  requests: number;
  blocked: number;
}

export interface AgentSummary {
  byKind: Map<AgentKind, number>;
  agents: AgentStat[];
  aiPages: [string, number][];
  /** Fetches of /llms.txt, /llms-full.txt and /robots.txt, by agent name. */
  discovery: Map<string, [string, number][]>;
}

const DISCOVERY = ["/llms.txt", "/llms-full.txt", "/robots.txt"];
const AI_KINDS = new Set<AgentKind>(["ai-assistant", "ai-search", "ai-training"]);
const ASSET =
  /\.(?:css|js|mjs|png|jpe?g|webp|avif|gif|svg|ico|woff2?|xml|txt|json|webmanifest|pdf)$/i;

export function summariseAgents(rows: RequestRow[], n = 5): AgentSummary {
  const byKind = new Map<AgentKind, number>();
  const agents = new Map<string, AgentStat>();
  const aiPages = new Map<string, number>();
  const discovery = new Map<string, Map<string, number>>();
  for (const r of rows) {
    const agent = classifyAgent(r.userAgent);
    if (!agent) continue;
    add(byKind, agent.kind, r.count);
    const stat = agents.get(agent.name) ?? { ...agent, requests: 0, blocked: 0 };
    stat.requests += r.count;
    if (r.status === 403 || r.status === 429) stat.blocked += r.count;
    agents.set(agent.name, stat);
    const ok = r.status >= 200 && r.status < 400;
    if (ok && AI_KINDS.has(agent.kind) && !ASSET.test(r.path)) add(aiPages, r.path, r.count);
    if (DISCOVERY.includes(r.path)) {
      const perPath = discovery.get(r.path) ?? new Map<string, number>();
      add(perPath, agent.name, r.count);
      discovery.set(r.path, perPath);
    }
  }
  return {
    byKind,
    agents: [...agents.values()].sort((a, b) => b.requests - a.requests),
    aiPages: top(aiPages, n),
    discovery: new Map([...discovery].map(([path, m]) => [path, top(m, n)])),
  };
}

const KIND_LABEL: Record<AgentKind, string> = {
  "ai-assistant": "AI assistants fetching for a person",
  "ai-search": "AI search indexers",
  "ai-training": "AI training crawlers",
  search: "Search engines",
  "other-bot": "Other bots and scripts",
};

const num = (n: number): string => n.toLocaleString("en-IE");

/** "+12%", "−30%", "new" or "" when both weeks are zero. */
export function change(now: number, before: number): string {
  if (before === 0) return now === 0 ? "" : " (new)";
  const pct = Math.round(((now - before) / before) * 100);
  if (pct === 0) return " (same as last week)";
  return ` (${pct > 0 ? "+" : "−"}${String(Math.abs(pct))}% on last week)`;
}

function list(items: [string, number][], unit: string): string[] {
  if (items.length === 0) return ["  • none"];
  return items.map(([k, v]) => `  • ${k}: ${num(v)} ${v === 1 ? unit.replace(/s$/, "") : unit}`);
}

const regions = new Intl.DisplayNames(["en-IE"], { type: "region" });

/** Web Analytics gives ISO country codes ("US"); show names. */
export function countryName(code: string): string {
  if (!/^[A-Z]{2}$/.test(code)) return code || "Unknown";
  return regions.of(code) ?? code;
}

const fmtDay = (d: Date): string =>
  d.toLocaleDateString("en-IE", { day: "numeric", month: "short", timeZone: "UTC" });

/** Slack mrkdwn. Also readable as plain text in a terminal. */
export function renderReport(current: Week, previous: Week, site = "eoan.ie"): string {
  const h = summariseHumans(current.pageviews);
  const hPrev = summariseHumans(previous.pageviews);
  const a = summariseAgents(current.requests);
  const aPrev = summariseAgents(previous.requests);
  const lastDay = new Date(current.end.getTime() - 86_400_000);
  const out: string[] = [
    `*${site} weekly report, ${fmtDay(current.start)} to ${fmtDay(lastDay)}*`,
    "",
    "*People* (Web Analytics, browsers that run JavaScript)",
    `Visits: ${num(h.visits)}${change(h.visits, hPrev.visits)}`,
    `Page views: ${num(h.views)}${change(h.views, hPrev.views)}`,
    "Top pages:",
    ...list(h.pages, "views"),
    "Top referrers:",
    ...list(h.referrers, "visits"),
    "Sent by AI assistants (people clicking a link in an answer):",
    ...list(h.aiReferrals, "visits"),
    "Top countries:",
    ...list(
      h.countries.map(([c, v]) => [countryName(c), v]),
      "visits",
    ),
    "",
    "*Agents* (Cloudflare request logs, by user agent)",
  ];
  for (const kind of Object.keys(KIND_LABEL) as AgentKind[]) {
    const n = a.byKind.get(kind) ?? 0;
    out.push(`${KIND_LABEL[kind]}: ${num(n)} requests${change(n, aPrev.byKind.get(kind) ?? 0)}`);
  }
  const named = a.agents.filter((s) => s.kind !== "other-bot").slice(0, 10);
  out.push("By agent:");
  if (named.length === 0) out.push("  • none");
  for (const s of named) {
    const blocked = s.blocked > 0 ? `, ${num(s.blocked)} blocked` : "";
    out.push(`  • ${s.name}: ${num(s.requests)}${blocked}`);
  }
  out.push("Pages AI agents read most:", ...list(a.aiPages, "requests"));
  for (const path of DISCOVERY) {
    const who = a.discovery.get(path) ?? [];
    const text = who.length ? who.map(([k, v]) => `${k} ${num(v)}`).join(", ") : "nobody";
    out.push(`${path}: ${text}`);
  }
  return `${out.join("\n")}\n`;
}
