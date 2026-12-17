/**
 * Weekly traffic report: people (Cloudflare Web Analytics) and agents (Cloudflare request logs,
 * sorted by user agent) for the last full Monday-to-Sunday week (UTC), against the week before.
 * Posts it to Slack. Runs every Monday from .github/workflows/weekly-report.yml.
 *
 *   npm run report                       # live, posts to Slack
 *   npm run report -- --dry-run          # live, prints instead of posting
 *   npm run report -- --input <file>     # from saved rows (scripts/fixtures/traffic-weeks.json)
 *
 * Env: CF_API_TOKEN (Account Analytics: Read + Zone Analytics: Read), CF_ACCOUNT_ID, CF_ZONE_ID,
 * CF_WEB_ANALYTICS_SITE_TAG, SLACK_REPORT_WEBHOOK_URL.
 *
 * The repo is public, so Actions logs are too: the report is never printed in CI, only posted.
 */
import { readFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import {
  AGENT_FILTER,
  lastTwoWeeks,
  renderReport,
  type PageviewRow,
  type RequestRow,
  type Week,
} from "../src/lib/traffic.ts";

const ENDPOINT = "https://api.cloudflare.com/client/v4/graphql";
const LIMIT = 10_000;
const DAY = 86_400_000;

function env(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env var ${name}. See the "Weekly report" section in README.md.`);
  return v;
}

interface GraphQLResponse<T> {
  data: T | null;
  errors?: { message: string }[] | null;
}

async function query<T>(gql: string): Promise<T> {
  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { Authorization: `Bearer ${env("CF_API_TOKEN")}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: gql }),
  });
  if (!res.ok) throw new Error(`Cloudflare returned HTTP ${String(res.status)}`);
  const body = (await res.json()) as GraphQLResponse<T>;
  // Cloudflare reports query errors with HTTP 200.
  if (body.errors?.length) throw new Error(body.errors.map((e) => e.message).join("; "));
  if (!body.data) throw new Error("Cloudflare returned no data");
  return body.data;
}

const q = (v: string): string => JSON.stringify(v);

interface RumData {
  viewer: {
    accounts: {
      rumPageloadEventsAdaptiveGroups: {
        count: number;
        sum: { visits: number };
        dimensions: { requestPath: string; refererHost: string; countryName: string };
      }[];
    }[];
  };
}

async function pageviews(start: Date, end: Date): Promise<PageviewRow[]> {
  const data = await query<RumData>(`{
    viewer { accounts(filter: { accountTag: ${q(env("CF_ACCOUNT_ID"))} }) {
      rumPageloadEventsAdaptiveGroups(limit: ${String(LIMIT)}, filter: {
        siteTag: ${q(env("CF_WEB_ANALYTICS_SITE_TAG"))},
        datetime_geq: ${q(start.toISOString())}, datetime_lt: ${q(end.toISOString())}
      }) { count sum { visits } dimensions { requestPath refererHost countryName } }
    } }
  }`);
  const groups = data.viewer.accounts[0]?.rumPageloadEventsAdaptiveGroups ?? [];
  if (groups.length === LIMIT) console.warn(`Web Analytics hit the ${String(LIMIT)} row limit`);
  return groups.map((g) => ({
    path: g.dimensions.requestPath,
    referer: g.dimensions.refererHost,
    country: g.dimensions.countryName,
    views: g.count,
    visits: g.sum.visits,
  }));
}

interface ZoneData {
  viewer: {
    zones: {
      httpRequestsAdaptiveGroups: {
        count: number;
        dimensions: { userAgent: string; clientRequestPath: string; edgeResponseStatus: number };
      }[];
    }[];
  };
}

async function requests(start: Date, end: Date): Promise<RequestRow[]> {
  const or = AGENT_FILTER.map((t) => `{ userAgent_like: ${q(`%${t}%`)} }`).join(", ");
  const data = await query<ZoneData>(`{
    viewer { zones(filter: { zoneTag: ${q(env("CF_ZONE_ID"))} }) {
      httpRequestsAdaptiveGroups(limit: ${String(LIMIT)}, filter: {
        requestSource: "eyeball",
        datetime_geq: ${q(start.toISOString())}, datetime_lt: ${q(end.toISOString())},
        OR: [${or}]
      }) { count dimensions { userAgent clientRequestPath edgeResponseStatus } }
    } }
  }`);
  const groups = data.viewer.zones[0]?.httpRequestsAdaptiveGroups ?? [];
  if (groups.length === LIMIT) console.warn(`Request logs hit the ${String(LIMIT)} row limit`);
  return groups.map((g) => ({
    userAgent: g.dimensions.userAgent,
    path: g.dimensions.clientRequestPath,
    status: g.dimensions.edgeResponseStatus,
    count: g.count,
  }));
}

/** One query per day, so no plan's maximum query window is exceeded. */
async function fetchWeek([start, end]: [Date, Date]): Promise<Week> {
  const week: Week = { start, end, pageviews: [], requests: [] };
  for (let t = start.getTime(); t < end.getTime(); t += DAY) {
    const [from, to] = [new Date(t), new Date(t + DAY)];
    week.pageviews.push(...(await pageviews(from, to)));
    week.requests.push(...(await requests(from, to)));
  }
  return week;
}

interface SavedWeeks {
  current: Omit<Week, "start" | "end"> & { start: string; end: string };
  previous: Omit<Week, "start" | "end"> & { start: string; end: string };
}

async function main(): Promise<void> {
  const { values } = parseArgs({
    options: { input: { type: "string" }, "dry-run": { type: "boolean", default: false } },
  });
  let current: Week;
  let previous: Week;
  if (values.input) {
    const saved = JSON.parse(await readFile(values.input, "utf8")) as SavedWeeks;
    const revive = (w: SavedWeeks["current"]): Week => ({
      ...w,
      start: new Date(w.start),
      end: new Date(w.end),
    });
    current = revive(saved.current);
    previous = revive(saved.previous);
  } else {
    const weeks = lastTwoWeeks(new Date());
    current = await fetchWeek(weeks.current);
    previous = await fetchWeek(weeks.previous);
  }

  const text = renderReport(current, previous);
  if (values["dry-run"] || values.input) {
    console.info(text);
    return;
  }
  const res = await fetch(env("SLACK_REPORT_WEBHOOK_URL"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
  });
  if (!res.ok) throw new Error(`Slack returned HTTP ${String(res.status)}`);
  console.info("Report posted to Slack.");
}

await main();
